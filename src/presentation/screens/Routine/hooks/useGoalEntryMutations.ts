import { useRef } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutineDay,
  RoutineOverdue,
  RoutineWeek,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";
import { updateCachedFetcherData } from "@infrastructure/fetcher";
import { uuidv4 } from "@infrastructure/uuid";
import { useTranslation } from "@presentation/i18n";

import {
  GoalChange,
  goalOnDay,
  goalOnHome,
  goalOnOverdue,
  goalOnWeek,
  GoalTarget,
} from "../models/goalPatch";
import invalidateRoutines from "./invalidateRoutines";

export type GoalEntryMutationsVM = ReturnType<typeof useGoalEntryMutations>;

// Spec 191 F2: the optimistic write of the cached reads (day, week, overdue, home). Each call patches the LATEST cache
// value (never a captured one), so repeated taps add up.
export function patchGoalTotals(
  target: GoalTarget,
  change: GoalChange,
  today: string,
): void {
  updateCachedFetcherData<RoutineDay>(routineKeys.days(), (day) =>
    goalOnDay(day, target, change, today),
  );
  updateCachedFetcherData<RoutineWeek>(routineKeys.weeks(), (week) =>
    goalOnWeek(week, target, change, today),
  );
  updateCachedFetcherData<RoutineOverdue>(routineKeys.overdues(), (overdue) =>
    goalOnOverdue(overdue, target, change, today),
  );
  updateCachedFetcherData<RoutineHome>(routineKeys.homes(), (home) =>
    goalOnHome(home, target, change),
  );
}

// Spec 191 FR 7, 16: "+step", "Other value", "Undo" and the delete of one entry. A tap shows at once; an error rolls the
// total back and says "Not logged. Try again". The reads are refetched when the last write in flight settles (the API may
// have marked the day done or undone the mark), so a fast second tap is never overwritten by the answer of the first.
function useGoalEntryMutations(input: {
  notify: (message: string) => void;
  today: string;
}) {
  const { notify, today } = input;
  const { t } = useTranslation();
  const inFlight = useRef(0);

  async function run(
    target: GoalTarget,
    change: GoalChange,
    write: () => Promise<void>,
    rollback: GoalChange | null,
  ): Promise<void> {
    inFlight.current += 1;
    patchGoalTotals(target, change, today);

    try {
      await write();
    } catch {
      if (rollback) {
        patchGoalTotals(target, rollback, today);
      }
      notify(t("routines.goal.notLogged"));
    } finally {
      inFlight.current -= 1;
    }

    if (inFlight.current === 0) {
      await invalidateRoutines({ stock: true });
    }
  }

  async function add(params: GoalTarget & { amount: number }): Promise<void> {
    const target = { dueDate: params.dueDate, taskId: params.taskId };

    await run(
      target,
      { delta: params.amount },
      async () => {
        await useCases.addRoutineGoalEntryUseCase.execute({
          ...target,
          amount: params.amount,
          clientId: uuidv4(),
        });
      },
      { delta: -params.amount },
    );
  }

  // "Undo": the API removes the last entry of the day and answers the day; the cached total takes its number.
  async function undoLast(taskId: string, dueDate: string): Promise<void> {
    const target = { dueDate, taskId };

    await run(
      target,
      { delta: 0 },
      async () => {
        const result =
          await useCases.deleteLastRoutineGoalEntryUseCase.execute(target);

        patchGoalTotals(target, { total: result.day.total }, today);
      },
      null,
    );
  }

  // "Delete" of one entry of the modal.
  async function remove(
    entryId: string,
    taskId: string,
    dueDate: string,
    amount: number,
  ): Promise<void> {
    const target = { dueDate, taskId };

    await run(
      target,
      { delta: -amount },
      async () => {
        await useCases.deleteRoutineGoalEntryUseCase.execute(entryId);
      },
      { delta: amount },
    );
  }

  return { add, remove, undoLast };
}

export default useGoalEntryMutations;
