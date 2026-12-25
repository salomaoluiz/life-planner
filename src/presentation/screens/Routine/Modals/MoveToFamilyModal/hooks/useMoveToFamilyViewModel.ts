import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

export type MoveToFamilyVM = ReturnType<typeof useMoveToFamilyViewModel>;

export default useMoveToFamilyViewModel;

// Spec 173 FR 19: the family picker of "Move to family", for a user with several non-archived families.
function useMoveToFamilyViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const routine = useRoutineQuery(id).data?.item;
  const owners = useOwners().data;
  const families = activeOwners(owners ?? []).filter(
    (owner) => owner.type === OwnerType.FAMILY,
  );
  const [familyId, setFamilyId] = useState<string>();
  const selected = familyId ?? families[0]?.id;

  const move = useMutation({
    cacheKey: [useCases.moveRoutineToFamilyUseCase.uniqueName],
    fetch: async (params: { familyId: string; id: string; locale?: string }) =>
      useCases.moveRoutineToFamilyUseCase.execute(params),
  });

  useEffect(() => {
    if (move.status === "success") {
      void invalidateRoutines({ stock: true });
      // Spec 185 FR 24: tasks whose room did not fit the family (50 rooms) lost it; the detail says so.
      if (move.data && move.data.roomsCleared > 0) {
        setRoutineFlash({
          count: move.data.roomsCleared,
          message: "routines.toast.roomsCleared",
        });
      }
      closeModal();
    }
  }, [move.status]);

  return {
    errorKey: move.error ? routineErrorKey(move.error) : undefined,
    families: families.map((family) => ({ id: family.id, name: family.name })),
    isSaving: move.isFetching,
    onClose: closeModal,
    onConfirm: () => {
      if (selected && routine) {
        move.mutate({
          familyId: selected,
          id: routine.id,
          locale: getLocale().languageTag,
        });
      }
    },
    onFamilyChange: setFamilyId,
    routineName: routine?.name ?? "",
    selected: selected ?? "",
  };
}
