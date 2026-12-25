import { useEffect, useRef, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineClock } from "@domain/services/routine/routineOccurrence";
import { updateCachedFetcherData } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { useRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useStockMarkResult from "@screens/Routine/hooks/useStockMarkResult";

import {
  applyMarkToDay,
  applyMarkToOverdue,
  OccurrenceTarget,
} from "../models/occurrencePatch";

export type OccurrenceMutationsVM = ReturnType<typeof useOccurrenceMutations>;

export interface TodayToast {
  // Spec 185 FR 22: the "marked as done" toast of the Mark done dialog lasts 4 s (the default is `TOAST_DURATION_MS`).
  durationMs?: number;
  // Spec 186 FR 18: the second line of the toast of a mark that touched the stock.
  hint?: string;
  id: number;
  message: string;
  // Undoes exactly the occurrence this toast is about (a later tap on another row never reaches it).
  undo?: () => void;
}

export const TOAST_DURATION_MS = 5000;
export const MARK_DONE_TOAST_MS = 4000;

type Snapshot = [readonly unknown[], unknown][];

function keyOf(target: OccurrenceTarget): string {
  return `${target.taskId}|${target.dueDate}`;
}

// Spec 174 FR 17, 28: one tap marks (optimistic, with a 5 s undo toast), a tap on a marked circle undoes, and an
// error rolls the screen back with an error toast.
function useOccurrenceMutations(input: {
  clock: RoutineClock;
  // Spec 179: the Overdue screen says "<task> marked as done today" instead of "<task> done".
  doneToast?: "overdue" | "today";
  meId: string;
}) {
  const { clock, doneToast, meId } = input;
  const { t } = useTranslation();
  const { openModal } = useModalNavigation();
  const stockResult = useStockMarkResult();
  const [toast, setToast] = useState<null | TodayToast>(null);
  const sequence = useRef(0);
  // The latest write per occurrence: an older failure never rolls back a newer tap.
  const latest = useRef(new Map<string, number>());

  function showToast(
    message: string,
    undo?: () => void,
    durationMs?: number,
    hint?: string,
  ) {
    sequence.current += 1;
    setToast({ durationMs, hint, id: sequence.current, message, undo });
  }

  // Spec 185 FR 22: the Mark done dialog hands over "<task> marked as done"; the screen under it shows it for 4 s with an
  // Undo that deletes that mark and reads the lists again.
  const { dismiss: dismissFlash, flash } = useRoutineFlash();

  useEffect(() => {
    if (flash?.message !== "routines.markDone.toastDone" || !flash.undo) {
      return;
    }

    const target = flash.undo;

    showToast(
      t("routines.markDone.toastDone", { name: flash.name ?? "" }),
      () => {
        void useCases.deleteRoutineMarkUseCase
          .execute(target)
          .then(async () => invalidateRoutines({ stock: true }))
          .catch(() => showToast(t("routines.today.toastError")));
      },
      MARK_DONE_TOAST_MS,
    );
    dismissFlash();
  }, [flash]);

  // Spec 186 FR 9, 18: the ask modal hands over what it took out; the toast says it (6 s) with an Undo that deletes the mark.
  useEffect(() => {
    if (
      flash?.message !== "routines.markStock.toast" ||
      !flash.undo ||
      !flash.consumption
    ) {
      return;
    }

    const target = flash.undo;
    const result = stockResult.toast(flash.consumption);

    showToast(
      result?.message ??
        t("routines.markDone.toastDone", { name: flash.name ?? "" }),
      () => {
        void useCases.deleteRoutineMarkUseCase
          .execute(target)
          .then(async () => invalidateRoutines({ stock: true }))
          .catch(() => showToast(t("routines.today.toastError")));
      },
      result?.durationMs,
      result?.hint,
    );
    dismissFlash();
  }, [flash]);

  // Patches every cached day and returns what it replaced, so a failure can put it back.
  function patch(
    target: OccurrenceTarget,
    mark: null | RoutineTaskMark,
  ): Snapshot {
    const snapshot: Snapshot = [];

    updateCachedFetcherData<RoutineDay>(routineKeys.days(), (day, queryKey) => {
      snapshot.push([queryKey, day]);

      return applyMarkToDay(day, target, mark, clock);
    });
    // Spec 179: the overdue reads lose the item at once (an undo refetches them).
    updateCachedFetcherData<RoutineOverdue>(
      routineKeys.overdues(),
      (overdue, queryKey) => {
        snapshot.push([queryKey, overdue]);

        return applyMarkToOverdue(overdue, target, mark, meId);
      },
    );

    return snapshot;
  }

  function rollback(snapshot: Snapshot) {
    snapshot.forEach(([queryKey, data]) =>
      updateCachedFetcherData<unknown>(queryKey as string[], () => data),
    );
  }

  async function write(
    target: OccurrenceTarget,
    mark: null | RoutineTaskMark,
    request: () => Promise<unknown>,
    announce: () => void,
  ): Promise<void> {
    sequence.current += 1;
    const ticket = sequence.current;
    latest.current.set(keyOf(target), ticket);
    const snapshot = patch(target, mark);

    announce();

    try {
      await request();
      void invalidateRoutines({ stock: true });
    } catch {
      if (latest.current.get(keyOf(target)) === ticket) {
        rollback(snapshot);
      }
      showToast(t("routines.today.toastError"));
    }
  }

  function optimisticMark(
    occurrence: RoutineOccurrence,
    doneById: string,
  ): RoutineTaskMark {
    return {
      doneById,
      doneOn: clock.today,
      id: `pending-${occurrence.taskId}-${occurrence.dueDate}`,
      markedAt: new Date().toISOString(),
      markedById: meId,
      note: null,
      skipReason: null,
      skipReasonKey: null,
      status: "DONE",
      // Spec 175 FR 12: the mark keeps whose turn it was.
      turnUserId: occurrence.turnUserId,
      // Spec 176: the server writes the weight; a pending mark has none yet.
      weight: null,
    };
  }

  async function undo(occurrence: RoutineOccurrence) {
    const target = {
      dueDate: occurrence.dueDate,
      taskId: occurrence.taskId,
    };
    await write(
      target,
      null,
      async () => useCases.deleteRoutineMarkUseCase.execute(target),
      () =>
        showToast(
          t("routines.today.toastUndone", { name: occurrence.task.name }),
        ),
    );
  }

  async function markDone(occurrence: RoutineOccurrence, doneById?: string) {
    // Spec 186 FR 8 (decision 9): a task that asks before taking out of the stock opens the ask modal and writes nothing yet.
    if (
      !doneById &&
      occurrence.stockMode === "ASK" &&
      occurrence.stockItems.length > 0
    ) {
      openModal("routines_mark_stock", {
        dueDate: occurrence.dueDate,
        routineId: occurrence.routineId,
        taskId: occurrence.taskId,
      });

      return;
    }

    const target = {
      dueDate: occurrence.dueDate,
      taskId: occurrence.taskId,
    };
    const input = doneById
      ? ({ doneById, status: "DONE" } as const)
      : ({ status: "DONE" } as const);
    await write(
      target,
      optimisticMark(occurrence, doneById ?? meId),
      async () => useCases.setRoutineMarkUseCase.execute({ ...target, input }),
      () =>
        showToast(
          t(
            doneToast === "overdue"
              ? "routines.overdue.doneToast"
              : "routines.today.toastDone",
            { name: occurrence.task.name, task: occurrence.task.name },
          ),
          () => {
            void undo(occurrence);
          },
        ),
    );
  }

  return {
    dismissToast: () => setToast(null),
    markDone,
    notify: showToast,
    toast,
    undo,
  };
}

export default useOccurrenceMutations;
