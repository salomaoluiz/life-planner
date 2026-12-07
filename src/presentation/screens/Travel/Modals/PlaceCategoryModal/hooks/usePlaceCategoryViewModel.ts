import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { PlaceCategoriesResult } from "@domain/entities/travel/TripPlaceEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { PLACE_COLORS } from "@presentation/constants/placeColors";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { PLACE_ICONS } from "@screens/Travel/models/placeModel";

export type PlaceCategoryVM = ReturnType<typeof usePlaceCategoryViewModel>;

export default usePlaceCategoryViewModel;

// Spec 149 FR 9, 12: name (1 to 40, unique per owner), a swatch color and an icon of the catalog.
function usePlaceCategoryViewModel() {
  const { categoryId, ownerId, ownerType } = useLocalSearchParams<{
    categoryId?: string;
    ownerId: string;
    ownerType: OwnerType;
  }>();
  const { closeModal } = useModalNavigation();
  const [ready, setReady] = useState(!categoryId);
  const [name, setName] = useState("");
  const [swatch, setSwatch] = useState(PLACE_COLORS[0]);
  const [icon, setIcon] = useState(PLACE_ICONS[0]);
  const [attempted, setAttempted] = useState(false);

  const query = useQuery<PlaceCategoriesResult>({
    cacheKey: travelKeys.placeCategories(ownerType, ownerId),
    fetch: async () =>
      useCases.getPlaceCategoriesUseCase.execute({ ownerId, ownerType }),
  });
  const save = useMutation({
    cacheKey: [useCases.createPlaceCategoryUseCase.uniqueName],
    fetch: useCases.createPlaceCategoryUseCase.execute,
  });
  const edit = useMutation({
    cacheKey: [useCases.updatePlaceCategoryUseCase.uniqueName],
    fetch: useCases.updatePlaceCategoryUseCase.execute,
  });
  const editing = query.data?.items.find((item) => item.id === categoryId);

  useEffect(() => {
    if (!ready && editing) {
      setName(editing.name);
      setSwatch(editing.color);
      setIcon(editing.icon);
      setReady(true);
    }
  }, [ready, editing]);

  useEffect(() => {
    if (save.status === "success" || edit.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status, edit.status]);

  const failure = save.error ?? edit.error;
  let failureKey: TranslationKeys | undefined;

  if (failure instanceof TripRefused) {
    failureKey = FAILURE_KEYS[failure.tripCode] ?? GENERIC_FAILURE;
  } else if (failure) {
    failureKey = GENERIC_FAILURE;
  }

  const emptyName = !name.trim();

  return {
    failureKey,
    icon,
    icons: PLACE_ICONS,
    isEditing: !!categoryId,
    isLoading: !ready,
    isSaving: save.status === "pending" || edit.status === "pending",
    name,
    nameError: attempted && emptyName,
    onClose: closeModal,
    onIconChange: setIcon,
    onNameChange: setName,
    onSave: () => {
      setAttempted(true);

      if (emptyName) {
        return;
      }
      if (categoryId) {
        edit.mutate({
          icon,
          id: categoryId,
          name: name.trim(),
          swatch,
        });
      } else {
        save.mutate({
          icon,
          name: name.trim(),
          ownerId,
          ownerType,
          swatch,
        });
      }
    },
    onSwatchChange: setSwatch,
    swatch,
    swatches: PLACE_COLORS,
  };
}

const GENERIC_FAILURE = "travel.placeCategories.form.generic" as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  PLACE_CATEGORIES_LIMIT: "travel.placeCategories.form.PLACE_CATEGORIES_LIMIT",
  PLACE_CATEGORY_NAME_IN_USE: "travel.placeCategories.nameInUse",
};
