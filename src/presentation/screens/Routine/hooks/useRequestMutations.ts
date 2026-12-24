import { useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";
import { RoutineSwapRequest } from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

// The state of a card after a tap: the card turns into a one-line result (spec 177 FR 20).
export interface RequestResult {
  // Undo of an accepted request: the owners the request wrote, to put back.
  back?: { dueDate: string; taskId: string; userId: string }[];
  kind: "accepted" | "refused";
  request: RoutineSwapRequest;
}

function omit(
  record: Record<string, RequestResult>,
  key: string,
): Record<string, RequestResult> {
  return Object.fromEntries(
    Object.entries(record).filter(([id]) => id !== key),
  );
}

// Spec 177 FR 12-14, 20: accept, refuse, cancel and the undo of an accept. A request that is no longer open (409) is a toast
// and a refetch, never a form error.
function useRequestMutations(notify: (message: string) => void) {
  const { t } = useTranslation();
  const [results, setResults] = useState<Record<string, RequestResult>>({});
  const [busy, setBusy] = useState<null | string>(null);

  function fail(error: unknown) {
    notify(
      error instanceof RoutineStale
        ? t("routines.swap.error.notOpen")
        : t(routineErrorKey(error)),
    );
    void invalidateRoutines();
  }

  async function run(id: string, action: () => Promise<void>) {
    setBusy(id);

    try {
      await action();
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function accept(request: RoutineSwapRequest) {
    await run(request.id, async () => {
      const { overrides } = await useCases.acceptSwapRequestUseCase.execute(
        request.id,
      );

      setResults((current) => ({
        ...current,
        [request.id]: {
          back: overrides
            .filter((override) => override.previousUserId !== null)
            .map((override) => ({
              dueDate: override.dueDate,
              taskId: override.taskId,
              userId: override.previousUserId as string,
            })),
          kind: "accepted",
          request,
        },
      }));
      await invalidateRoutines();
    });
  }

  async function refuse(request: RoutineSwapRequest) {
    await run(request.id, async () => {
      await useCases.refuseSwapRequestUseCase.execute(request.id);
      setResults((current) => ({
        ...current,
        [request.id]: { kind: "refused", request },
      }));
      await invalidateRoutines();
    });
  }

  // Undo = a direct change back to the previous owner of every date the accept moved; Back = show the card again when
  // the server still lists it.
  async function undo(id: string) {
    const result = results[id];

    await run(id, async () => {
      for (const item of result?.back ?? []) {
        await useCases.setOccurrenceOwnerUseCase.execute(item);
      }

      setResults((current) => omit(current, id));
      await invalidateRoutines();
    });
  }

  // Back from "You refused": the card returns only if the server still lists the request (an open one).
  async function back(id: string) {
    setResults((current) => omit(current, id));
    await invalidateRoutines();
  }

  async function cancel(requestId: string) {
    await run(requestId, async () => {
      await useCases.cancelSwapRequestUseCase.execute(requestId);
      notify(t("routines.swap.cancelled"));
      await invalidateRoutines();
    });
  }

  return { accept, back, busy, cancel, refuse, results, undo };
}

export default useRequestMutations;
