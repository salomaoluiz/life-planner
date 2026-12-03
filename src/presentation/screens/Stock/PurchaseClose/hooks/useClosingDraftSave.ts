import { useEffect, useRef, useState } from "react";

import { useCases } from "@application/useCases";
import { ClosingDraftEntity } from "@domain/entities/stock/PurchaseEntity";

import { lockConflictOf, LostLock, lostLockOf } from "../models/ClosingLock";

// Spec 138 FR 11: the draft is saved with this debounce after typing, and at once on a step change.
export const CLOSING_DRAFT_DEBOUNCE_MS = 1_000;

export type DraftSaveStatus = "ERROR" | "IDLE" | "SAVED";

// FR 11/14: silent saves of the wizard state; a failure shows "Não salvo · tentar de novo" and retries on the next
// change, a 409 means the lock moved (the wizard turns read-only).
function useClosingDraftSave(params: {
  draft: ClosingDraftEntity;
  enabled: boolean;
  id?: string;
  onLost: (lost: LostLock) => void;
  userId?: string;
}) {
  const { draft, enabled, id, onLost, userId } = params;
  const [status, setStatus] = useState<DraftSaveStatus>("IDLE");
  const saved = useRef<string>();
  const savedStep = useRef<string>();
  const latest = useRef(draft);
  const active = useRef(enabled);
  const body = JSON.stringify(draft);

  latest.current = draft;
  active.current = enabled;

  async function save() {
    if (!id) {
      return;
    }

    const payload = JSON.stringify(latest.current);

    try {
      await useCases.saveClosingDraftUseCase.execute({
        draft: latest.current,
        id,
      });
      saved.current = payload;
      savedStep.current = latest.current.step;
      setStatus("SAVED");
    } catch (error) {
      const conflict = lockConflictOf(error);

      if (conflict) {
        onLost(lostLockOf(conflict, userId));

        return;
      }

      setStatus("ERROR");
    }
  }

  // Leaving inside the debounce window must not lose the last typing: the wizard flushes before the lock is released.
  async function flush() {
    if (
      active.current &&
      saved.current !== undefined &&
      saved.current !== JSON.stringify(latest.current)
    ) {
      await save();
    }
  }

  // The first state after hydration is what the server already has: nothing to save until the person types.
  useEffect(() => {
    if (!enabled) {
      saved.current = undefined;
      savedStep.current = undefined;

      return undefined;
    }

    if (saved.current === undefined) {
      saved.current = body;
      savedStep.current = draft.step;

      return undefined;
    }

    if (saved.current === body) {
      return undefined;
    }

    const delay =
      savedStep.current === draft.step ? CLOSING_DRAFT_DEBOUNCE_MS : 0;
    const timer = setTimeout(() => void save(), delay);

    return () => clearTimeout(timer);
  }, [body, enabled]);

  return { flush, retry: save, status };
}

export default useClosingDraftSave;
