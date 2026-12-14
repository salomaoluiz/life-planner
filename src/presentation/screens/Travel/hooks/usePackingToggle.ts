import { useCallback, useState } from "react";

import { useCases } from "@application/useCases";
import { PackingItem } from "@domain/entities/travel/TripPackingEntities";

import invalidateTravel from "./invalidateTravel";

export type PackingToggle = ReturnType<typeof usePackingToggle>;

export default usePackingToggle;

function omit(values: Record<string, boolean>, key: string) {
  const rest = { ...values };

  delete rest[key];

  return rest;
}

// Spec 156 FR 12: tick and untick are optimistic and roll back on an error. `overlay` holds what the user just changed
// (true = packed, false = unpacked); a row leaves it when the server answered and the lists were read again (or when
// the call failed, which also raises `failed`).
function usePackingToggle() {
  const [overlay, setOverlay] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);

  const toggle = useCallback(async (item: PackingItem) => {
    const packed = !item.packedAt;

    setFailed(false);
    setOverlay((current) => ({ ...current, [item.id]: packed }));

    try {
      await (packed
        ? useCases.setPackingItemPackedUseCase.execute(item.id)
        : useCases.clearPackingItemPackedUseCase.execute(item.id));
      await invalidateTravel();
    } catch {
      setFailed(true);
    }
    setOverlay((current) => omit(current, item.id));
  }, []);

  return {
    failed,
    onDismissFailure: () => setFailed(false),
    overlay,
    toggle,
  };
}
