import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";

export type PackingSaveTemplateVM = ReturnType<
  typeof usePackingSaveTemplateViewModel
>;

export default usePackingSaveTemplateViewModel;

// Spec 156 FR 18: a name and an owner (the trip owner by default; any owner the user belongs to).
const GENERIC_FAILURE = "travel.packingTemplate.error" as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  PACKING_TEMPLATE_EMPTY: "travel.packingTemplate.saveAsEmpty",
  PACKING_TEMPLATE_NAME_IN_USE: "travel.packingTemplate.nameInUse",
  PACKING_TEMPLATE_TOO_LARGE: "travel.packingTemplate.tooLarge",
  PACKING_TEMPLATES_LIMIT: "travel.packingTemplate.limit",
};

function usePackingSaveTemplateViewModel() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { closeModal } = useModalNavigation();
  const owners = useOwners();
  const today = localToday();
  const [name, setName] = useState("");
  const [ownerKey, setOwnerKey] = useState<string>();
  const [attempted, setAttempted] = useState(false);
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const save = useMutation({
    cacheKey: [useCases.saveTripPackingAsTemplateUseCase.uniqueName],
    fetch: useCases.saveTripPackingAsTemplateUseCase.execute,
  });
  const trip = tripQuery.data;
  const options = (owners.data ?? []).map((owner) => ({
    id: owner.id,
    label: owner.name,
    type: owner.type as OwnerType,
  }));
  const chosen =
    options.find((option) => `${option.type}:${option.id}` === ownerKey) ??
    options.find((option) => option.id === trip?.owner.id) ??
    options[0];

  useEffect(() => {
    if (save.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status, closeModal]);

  const failure = save.error;
  let failureKey: TranslationKeys | undefined;

  if (failure instanceof TripRefused) {
    failureKey = FAILURE_KEYS[failure.tripCode] ?? GENERIC_FAILURE;
  } else if (failure) {
    failureKey = GENERIC_FAILURE;
  }

  const emptyName = !name.trim();

  return {
    failureKey,
    isSaving: save.status === "pending",
    name,
    nameError: attempted && emptyName,
    onClose: closeModal,
    onNameChange: setName,
    onOwnerChange: setOwnerKey,
    onSave: () => {
      setAttempted(true);

      if (emptyName || !chosen) {
        return;
      }

      save.mutate({
        name: name.trim(),
        ownerId: chosen.id,
        ownerType: chosen.type,
        tripId,
      });
    },
    options: options.map((option) => ({
      label: option.label,
      value: `${option.type}:${option.id}`,
    })),
    owner: chosen ? `${chosen.type}:${chosen.id}` : undefined,
  };
}
