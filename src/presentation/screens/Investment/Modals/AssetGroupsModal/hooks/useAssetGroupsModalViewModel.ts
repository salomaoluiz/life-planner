import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { MatrixAnalysis } from "@domain/entities/investment/MatrixEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type AssetGroupsModalVM = ReturnType<
  typeof useAssetGroupsModalViewModel
>;

export default useAssetGroupsModalViewModel;

// Spec 142 FR 8, 27: the groups allowed for the class of the asset, as a checkbox list; it applies from the next review.
function useAssetGroupsModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ assetId: string }>();
  const [chosen, setChosen] = useState<string[]>();

  const analysis = useQuery<MatrixAnalysis>({
    cacheKey: investmentKeys.assetAnalysis(params.assetId),
    fetch: async () =>
      useCases.getInvestmentAssetAnalysisUseCase.execute(params.assetId),
  });
  const save = useMutation({
    cacheKey: [useCases.setInvestmentAssetAnalysisGroupsUseCase.uniqueName],
    fetch: useCases.setInvestmentAssetAnalysisGroupsUseCase.execute,
  });

  useEffect(() => {
    if (save.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [save.status]);

  const groups = analysis.data?.groups ?? [];
  const ids =
    chosen ?? groups.filter((group) => group.linked).map((group) => group.id);

  return {
    canSave: !!analysis.data && !save.isFetching,
    failure: getInvestmentErrorMessage(save.error),
    groups,
    ids,
    isLoading: !analysis.data && analysis.status !== "error",
    isSaving: save.isFetching,
    onClose: closeModal,
    onManage: () => {
      closeModal();
      router.push("/investments/matrix" as never);
    },
    onSave: () => save.mutate({ assetId: params.assetId, groupIds: ids }),
    onToggle: (id: string) =>
      setChosen(
        ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
      ),
  };
}
