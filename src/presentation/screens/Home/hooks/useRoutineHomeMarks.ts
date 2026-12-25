import { useEffect, useRef, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  HOME_MARK_LINGER_MS,
  RoutineHome,
  RoutineHomePending,
} from "@domain/entities/routine/RoutineHomeEntities";
import { homeRowKey } from "@domain/services/routine/routineHomeRows";
import {
  invalidateFetcherData,
  updateCachedFetcherData,
} from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import { applyMarkToHome, applyUndoToHome } from "../models/routineHomePatch";

export interface RoutineHomeToast {
  id: number;
  message: string;
  // Undoes exactly the row this toast is about.
  undo?: () => void;
}

type Snapshot = [readonly unknown[], unknown][];

// Spec 181 FR 10-11: one tap marks the task done (optimistic), the row stays struck through for 4 s with an undo
// toast, a tap on the filled circle or on "Undo" deletes the mark, and an error rolls the card back with the 174
// error message. It does not use the Today mutations (those patch the day caches and keep a 5 s toast).
function useRoutineHomeMarks() {
  const { t } = useTranslation();
  const [lingering, setLingering] = useState<RoutineHomePending[]>([]);
  const [toast, setToast] = useState<null | RoutineHomeToast>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const sequence = useRef(0);
  // The latest write per row: an older failure never rolls back a newer tap.
  const latest = useRef(new Map<string, number>());

  useEffect(() => {
    const pending = timers.current;

    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  function showToast(message: string, undo?: () => void) {
    sequence.current += 1;
    setToast({ id: sequence.current, message, undo });
  }

  function patch(update: (home: RoutineHome) => RoutineHome): Snapshot {
    const snapshot: Snapshot = [];

    updateCachedFetcherData<RoutineHome>(
      routineKeys.homes(),
      (home, queryKey) => {
        snapshot.push([queryKey, home]);

        return update(home);
      },
    );

    return snapshot;
  }

  function rollback(snapshot: Snapshot) {
    snapshot.forEach(([queryKey, data]) =>
      updateCachedFetcherData<unknown>(queryKey as string[], () => data),
    );
  }

  function dropLinger(key: string) {
    const timer = timers.current.get(key);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(key);
    }
    setLingering((rows) => rows.filter((row) => homeRowKey(row) !== key));
  }

  function nextTicket(key: string): number {
    sequence.current += 1;
    latest.current.set(key, sequence.current);

    return sequence.current;
  }

  async function undo(row: RoutineHomePending) {
    const key = homeRowKey(row);
    const ticket = nextTicket(key);
    const snapshot = patch((home) => applyUndoToHome(home, row));

    dropLinger(key);
    setToast(null);

    try {
      await useCases.deleteRoutineMarkUseCase.execute({
        dueDate: row.dueDate,
        taskId: row.taskId,
      });
      void invalidateRoutines({ stock: true });
    } catch (error) {
      if (latest.current.get(key) === ticket) {
        rollback(snapshot);
      }
      showToast(t(routineErrorKey(error)));
      void invalidateFetcherData(routineKeys.homes());
    }
  }

  async function mark(row: RoutineHomePending) {
    const key = homeRowKey(row);
    const ticket = nextTicket(key);
    const snapshot = patch((home) => applyMarkToHome(home, row));

    setLingering((rows) => [
      ...rows.filter((item) => homeRowKey(item) !== key),
      row,
    ]);
    timers.current.set(
      key,
      setTimeout(() => dropLinger(key), HOME_MARK_LINGER_MS),
    );
    showToast(t("home.routines.doneToast", { task: row.name }), () => {
      void undo(row);
    });

    try {
      await useCases.setRoutineMarkUseCase.execute({
        dueDate: row.dueDate,
        input: { status: "DONE" },
        taskId: row.taskId,
      });
      void invalidateRoutines({ stock: true });
    } catch (error) {
      if (latest.current.get(key) === ticket) {
        rollback(snapshot);
        dropLinger(key);
      }
      showToast(t(routineErrorKey(error)));
      void invalidateFetcherData(routineKeys.homes());
    }
  }

  async function toggle(row: RoutineHomePending) {
    const key = homeRowKey(row);
    const lingeringRow = lingering.find((item) => homeRowKey(item) === key);

    return lingeringRow ? undo(lingeringRow) : mark(row);
  }

  return {
    dismissToast: () => setToast(null),
    lingering,
    toast,
    toggle,
  };
}

export default useRoutineHomeMarks;
