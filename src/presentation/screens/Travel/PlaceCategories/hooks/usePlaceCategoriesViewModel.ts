import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  PlaceCategoriesResult,
  PlaceCategory,
} from "@domain/entities/travel/TripPlaceEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

export type PlaceCategoriesVM = ReturnType<typeof usePlaceCategoriesViewModel>;

export default usePlaceCategoriesViewModel;

// Spec 149 FR 12: one owner at a time (the owner switch shows when the user reads more than one); a category used by
// places is archived, never deleted (the server answers 409 and the row says so).
function usePlaceCategoriesViewModel() {
  const { openModal } = useModalNavigation();
  const owners = useOwners().data ?? [];
  const [ownerId, setOwnerId] = useState<string>();
  const [pendingDelete, setPendingDelete] = useState<PlaceCategory>();
  const [blocked, setBlocked] = useState<PlaceCategory>();
  const owner = owners.find((item) => item.id === ownerId) ?? owners[0];

  const query = useQuery<PlaceCategoriesResult>({
    cacheKey: travelKeys.placeCategories(owner?.type ?? "", owner?.id ?? ""),
    enabled: !!owner,
    fetch: async () =>
      useCases.getPlaceCategoriesUseCase.execute({
        ownerId: (owner as { id: string }).id,
        ownerType: (owner as { type: OwnerType }).type,
      }),
  });
  const archive = useMutation({
    cacheKey: [useCases.updatePlaceCategoryUseCase.uniqueName],
    fetch: useCases.updatePlaceCategoryUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deletePlaceCategoryUseCase.uniqueName],
    fetch: useCases.deletePlaceCategoryUseCase.execute,
  });

  useEffect(() => {
    if (archive.status === "success" || remove.status === "success") {
      setPendingDelete(undefined);
      void invalidateTravel();
    }
  }, [archive.status, remove.status]);

  // The server refused the delete (a place uses the category): the row offers the archive instead.
  useEffect(() => {
    if (
      remove.error instanceof TripRefused &&
      remove.error.tripCode === "PLACE_CATEGORY_IN_USE"
    ) {
      setBlocked(pendingDelete);
      setPendingDelete(undefined);
    }
  }, [remove.error]);

  const data = query.data;

  return {
    blocked,
    canWrite: !!owner && !owner.archived && !data?.readOnly,
    errorKey:
      query.error && !data
        ? ("travel.placeCategories.error" as const)
        : undefined,
    isLoading: query.isFetching && !data,
    isRemoving: remove.status === "pending",
    items: data?.items ?? [],
    onAdd: () =>
      owner &&
      openModal("travel_place_category", {
        ownerId: owner.id,
        ownerType: owner.type,
      }),
    onArchiveToggle: (category: PlaceCategory) => {
      setBlocked(undefined);
      archive.mutate({ archived: !category.archived, id: category.id });
    },
    onDeleteCancel: () => setPendingDelete(undefined),
    onDeleteConfirm: () => {
      if (pendingDelete) {
        remove.mutate(pendingDelete.id);
      }
    },
    onDeleteRequest: (category: PlaceCategory) => {
      setBlocked(undefined);
      setPendingDelete(category);
    },
    onEdit: (category: PlaceCategory) =>
      owner &&
      openModal("travel_place_category", {
        categoryId: category.id,
        ownerId: owner.id,
        ownerType: owner.type,
      }),
    onOwnerChange: setOwnerId,
    onRetry: async () => query.refetch(),
    owner,
    owners,
    pendingDelete,
    showOwnerSwitch: owners.length > 1,
    suggestions: data?.suggestions ?? [],
  };
}
