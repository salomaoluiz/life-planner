import { useCallback, useState } from "react";

import { useCases } from "@application/useCases";
import {
  ChecklistItem,
  ChecklistState,
} from "@domain/entities/travel/TripChecklistEntities";

import invalidateTravel from "./invalidateTravel";

export type ChecklistToggle = ReturnType<typeof useChecklistToggle>;

export default useChecklistToggle;

function omit(values: Record<string, boolean>, key: string) {
  const rest = { ...values };

  delete rest[key];

  return rest;
}

// Spec 155 FR 8: tick and untick are optimistic and roll back on an error. `overlay` holds what the user just changed
// (true = ticked, false = unticked); a row leaves it when the server answered and the lists were read again (or when
// the call failed, which also raises `failed`). `keep` leaves a ticked row in place (the section shows "Done just now").
function useChecklistToggle(keep = false) {
  const [overlay, setOverlay] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);

  const toggle = useCallback(
    async (item: ChecklistItem) => {
      const ticked = item.state !== ChecklistState.DONE;

      setFailed(false);
      setOverlay((current) => ({ ...current, [item.id]: ticked }));

      try {
        await (ticked
          ? useCases.setChecklistItemDoneUseCase.execute(item.id)
          : useCases.clearChecklistItemDoneUseCase.execute(item.id));
        await invalidateTravel();
      } catch {
        setFailed(true);
        setOverlay((current) => omit(current, item.id));

        return;
      }
      if (!(keep && ticked)) {
        setOverlay((current) => omit(current, item.id));
      }
    },
    [keep],
  );

  return {
    failed,
    onDismissFailure: () => setFailed(false),
    overlay,
    toggle,
  };
}
