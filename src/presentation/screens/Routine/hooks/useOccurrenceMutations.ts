import { useEffect, useRef, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { formatAmount } from "@components/AmountText/formatAmount";
import { RoutineExpenseRowPaid } from "@domain/entities/errors";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineMarkExpense } from "@domain/entities/routine/RoutineExpensePlanEntities";
import { RoutineConsumption } from "@domain/entities/routine/RoutineStockEntities";
import { RoutineClock } from "@domain/services/routine/routineOccurrence";
import { updateCachedFetcherData } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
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
  // Spec 188 FR 10: the undo was refused because the expense of the mark is paid (the screen shows its dialog, not a toast).
  paidRowId?: string;
  // Spec 186 FR 18: the toast of a mark that touched the stock (the dark stock toast with its hint line).
  stock?: boolean;
  // Undoes exactly the occurrence this toast is about (a later tap on another row never reaches it).
  undo?: () => void;
}

export const TOAST_DURATION_MS = 5000;
export const MARK_DONE_TOAST_MS = 4000;

type Snapshot = [readonly unknown[], unknown][];

// Spec 188: the task drives an expense plan (a mark or an undo moves a finance row).
function hasPlan(occurrence: RoutineOccurrence): boolean {
  return occurrence.expensePlan?.status === "ACTIVE";
}

function keyOf(target: OccurrenceTarget): string {
  return `${target.taskId}|${target.dueDate}`;
}

// What undoing a mark puts back: the entries that were really taken out.
function restoredFrom(consumption: RoutineConsumption[]) {
  return consumption
    .filter((entry) => entry.skipped === undefined && entry.consumed > 0)
    .map((entry) => ({
      description: entry.description,
      itemId: entry.itemId,
      quantity: entry.consumed,
      unit: entry.unit,
    }));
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
  const localeTag = useLocaleTag();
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
    stock?: boolean,
  ) {
    sequence.current += 1;
    setToast({
      durationMs,
      hint,
      id: sequence.current,
      message,
      stock,
      undo,
    });
  }

  // Spec 188 FR 10: `409 EXPENSE_ROW_PAID`: the mark stays and the dialog offers to open the expense.
  function showPaidExpense(rowId: string) {
    sequence.current += 1;
    setToast({
      id: sequence.current,
      message: t("routines.expensePlan.undoPaid"),
      paidRowId: rowId,
    });
  }

  // Spec 188 FR 8: "Done · expense of R$ 350,00 added (unpaid)" with the undo of the mark.
  function expenseToast(expense: RoutineMarkExpense) {
    return t("routines.expensePlan.toast", {
      value: formatAmount(
        expense.value,
        localeTag,
        toCurrencyCode(expense.currency),
      ),
    });
  }

  function onUndoError(error: unknown) {
    if (error instanceof RoutineExpenseRowPaid) {
      showPaidExpense(error.rowId);

      return;
    }

    showToast(t("routines.today.toastError"));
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
          .then(async () => invalidateRoutines({ finance: true, stock: true }))
          .catch(onUndoError);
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
          .then(async () => invalidateRoutines({ finance: true, stock: true }))
          .catch(onUndoError);
      },
      result?.durationMs,
      result?.hint,
      true,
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

  async function write<Result>(
    target: OccurrenceTarget,
    mark: null | RoutineTaskMark,
    request: () => Promise<Result>,
    announce: () => void,
    // Spec 186 FR 18: what the server answered (a linked task shows its toast from the consumption it carries).
    onResult?: (result: Result) => void,
    // Spec 188: the task drives an expense plan, so the finance lists refetch too.
    finance = false,
  ): Promise<void> {
    sequence.current += 1;
    const ticket = sequence.current;
    latest.current.set(keyOf(target), ticket);
    const snapshot = patch(target, mark);

    announce();

    try {
      const result = await request();

      void invalidateRoutines(
        finance ? { finance, stock: true } : { stock: true },
      );
      onResult?.(result);
    } catch (error) {
      if (latest.current.get(keyOf(target)) === ticket) {
        rollback(snapshot);
      }
      onUndoError(error);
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

  async function undo(
    occurrence: RoutineOccurrence,
    consumption?: RoutineConsumption[],
  ) {
    const target = {
      dueDate: occurrence.dueDate,
      taskId: occurrence.taskId,
    };
    // Spec 186 FR 14: undoing a mark that took out of the stock says what went back (the API answers 204: the toast is built
    // from the consumption the mark answered with).
    const restored = stockResult.restoredToast(restoredFrom(consumption ?? []));

    await write(
      target,
      null,
      async () => useCases.deleteRoutineMarkUseCase.execute(target),
      () =>
        restored
          ? showToast(
              restored.message,
              undefined,
              restored.durationMs,
              undefined,
              true,
            )
          : showToast(
              t("routines.today.toastUndone", { name: occurrence.task.name }),
            ),
      undefined,
      hasPlan(occurrence),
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
    const linked = occurrence.stockItems.length > 0;

    // Spec 189 FR 23: a family task with points on says "+N points" (the stored value the answer carries).
    const pointsRow = occurrence.points !== undefined;

    function doneText(points?: number) {
      if (points !== undefined) {
        return t("routines.points.toast.donePoints", {
          count: points,
          name: occurrence.task.name,
        });
      }

      return t(
        doneToast === "overdue"
          ? "routines.overdue.doneToast"
          : "routines.today.toastDone",
        { name: occurrence.task.name, task: occurrence.task.name },
      );
    }

    // Spec 186 decision 10: a linked task shows no "done" toast at once; the answer says what was taken out of the stock.
    // Spec 188 FR 8: a DONE that made an unpaid expense says so ("Done · expense of ... added (unpaid)").
    await write(
      target,
      optimisticMark(occurrence, doneById ?? meId),
      async () => useCases.setRoutineMarkUseCase.execute({ ...target, input }),
      () => {
        // The points toast waits for the answer: it says what the server stored.
        if (!linked && !pointsRow) {
          showToast(doneText(), () => {
            void undo(occurrence);
          });
        }
      },
      linked || hasPlan(occurrence) || pointsRow
        ? (result) => {
            const consumption = result.consumption;
            const stockToast = stockResult.toast(consumption);

            if (stockToast) {
              showToast(
                stockToast.message,
                () => {
                  void undo(occurrence, consumption);
                },
                stockToast.durationMs,
                stockToast.hint,
                true,
              );

              return;
            }

            showToast(
              result.expense
                ? expenseToast(result.expense)
                : doneText(result.points),
              () => {
                void undo(occurrence);
              },
            );
          }
        : undefined,
      hasPlan(occurrence),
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
