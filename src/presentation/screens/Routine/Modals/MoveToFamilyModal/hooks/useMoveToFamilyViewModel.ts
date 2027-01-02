import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import {
  movedFlash,
  setRoutineFlash,
} from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

export type MoveToFamilyVM = ReturnType<typeof useMoveToFamilyViewModel>;

export default useMoveToFamilyViewModel;

// Spec 173 FR 19: the family picker of "Move to family", for a user with several non-archived families.
function useMoveToFamilyViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const detail = useRoutineQuery(id).data;
  const routine = detail?.item;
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
      // Spec 185 FR 24, spec 186 FR 24: the rooms lost (50 rooms) and the stock links dropped; the detail says so.
      const flash = move.data ? movedFlash(move.data) : null;

      if (flash) {
        setRoutineFlash(flash);
      }
      closeModal();
    }
  }, [move.status]);

  return {
    // Spec 190 section 4: the comments written while the routine was personal become visible to the family.
    commentCount: detail?.commentCount ?? 0,
    errorKey: move.error ? routineErrorKey(move.error) : undefined,
    // Spec 191 FR 13: "Remove the goal from {{n}} tasks before moving to the family".
    errorParams:
      move.error instanceof RoutineRefused
        ? { n: move.error.details.taskCount ?? 0 }
        : undefined,
    families: families.map((family) => ({ id: family.id, name: family.name })),
    // Spec 186 FR 24: the note "stock items are matched by name" shows only when a task takes items out of the stock.
    hasStockLinks:
      detail?.tasks.some((task) => task.stockItems.length > 0) ?? false,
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
