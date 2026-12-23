import { useRef, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";
import { useTranslation } from "@presentation/i18n";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";

import { SuggestionUI } from "../models/BalanceUIModel";

export interface BalanceToast {
  id: number;
  message: string;
  // Present when the toast can revert what it announces.
  undo?: () => void;
}

export const BALANCE_TOAST_MS = 8000;

// Spec 176 FR 9-10: "Apply" is a normal task update (`assigneeIds: [to]`) guarded by `expectedAssigneeIds: [from]`; the
// toast reverts it with the reverse guard. A stale suggestion (409) refetches and says so; nothing is written.
function useApplySuggestion() {
  const { t } = useTranslation();
  const [toast, setToast] = useState<BalanceToast | null>(null);
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);

  function show(message: string, undo?: () => void) {
    sequence.current += 1;
    setToast({ id: sequence.current, message, undo });
  }

  async function move(input: {
    from: string;
    taskId: string;
    to: string;
  }): Promise<boolean> {
    try {
      await useCases.updateRoutineTaskUseCase.execute({
        assigneeIds: [input.to],
        expectedAssigneeIds: [input.from],
        id: input.taskId,
      });
      await invalidateRoutines();

      return true;
    } catch (error) {
      await invalidateRoutines();
      show(
        error instanceof RoutineStale
          ? t("routines.balance.stale")
          : t("routines.today.toastError"),
      );

      return false;
    }
  }

  async function apply(suggestion: SuggestionUI) {
    if (busy) {
      return;
    }

    setBusy(true);

    const done = await move({
      from: suggestion.fromUserId,
      taskId: suggestion.taskId,
      to: suggestion.toUserId,
    });

    setBusy(false);

    if (!done) {
      return;
    }

    show(
      t("routines.balance.applied", {
        name: suggestion.to,
        task: suggestion.task,
      }),
      () => void undo(suggestion),
    );
  }

  async function undo(suggestion: SuggestionUI) {
    setToast(null);

    await move({
      from: suggestion.toUserId,
      taskId: suggestion.taskId,
      to: suggestion.fromUserId,
    });
  }

  return {
    apply,
    busy,
    dismissToast: () => setToast(null),
    toast,
  };
}

export default useApplySuggestion;
