import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { buildOwnerChoices } from "@screens/Financial/models/ownerOptions";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type MatrixCopyModalVM = ReturnType<typeof useMatrixCopyModalViewModel>;

export default useMatrixCopyModalViewModel;

// Spec 142 FR 7: copies groups (all by default) of another owner into this one; the copies never link to the source.
function useMatrixCopyModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ ownerId: string }>();
  const locale = useLocaleTag().startsWith("pt") ? "pt-BR" : "en-US";
  const owners = useOwners().data;
  const sourceChoices = useMemo(
    () =>
      buildOwnerChoices(owners ?? []).filter(
        (item) => item.value !== params.ownerId,
      ),
    [owners, params.ownerId],
  );
  const [sourceSelection, setSourceSelection] = useState<string>();
  const sourceId = sourceSelection ?? sourceChoices[0]?.value;
  const [excluded, setExcluded] = useState<string[]>([]);
  const [applyExisting, setApplyExisting] = useState(false);

  const groups = useQuery<MatrixGroup[]>({
    cacheKey: investmentKeys.matrixGroups(sourceId ?? "none", false),
    enabled: !!sourceId,
    fetch: async () =>
      useCases.getInvestmentMatrixGroupsUseCase.execute({
        ownerId: sourceId as string,
      }),
  });
  const save = useMutation({
    cacheKey: [useCases.copyInvestmentMatrixGroupsUseCase.uniqueName],
    fetch: useCases.copyInvestmentMatrixGroupsUseCase.execute,
  });

  useEffect(() => {
    if (save.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [save.status]);

  const list = groups.data ?? [];
  const chosen = list.filter((group) => !excluded.includes(group.id));

  return {
    applyExisting,
    canSave: chosen.length > 0 && !save.isFetching,
    chosenIds: chosen.map((group) => group.id),
    failure: getInvestmentErrorMessage(save.error),
    groups: list,
    isLoading: !!sourceId && !groups.data && groups.status !== "error",
    isSaving: save.isFetching,
    onApplyExistingChange: () => setApplyExisting((current) => !current),
    onClose: closeModal,
    onSave: () =>
      save.mutate({
        applyDefaultsToExisting: applyExisting,
        fromOwnerId: sourceId as string,
        groupIds: chosen.map((group) => group.id),
        locale,
        toOwnerId: params.ownerId,
      }),
    onSourceChange: (value: string) => {
      setSourceSelection(value);
      setExcluded([]);
    },
    onToggle: (id: string) =>
      setExcluded((current) =>
        current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id],
      ),
    sourceChoices,
    sourceId,
  };
}
