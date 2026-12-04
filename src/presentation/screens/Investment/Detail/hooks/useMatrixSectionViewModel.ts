import { router } from "expo-router";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import { MatrixAnalysis } from "@domain/entities/investment/MatrixEntities";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type MatrixSectionVM = ReturnType<typeof useMatrixSectionViewModel>;

export default useMatrixSectionViewModel;

// Spec 142 FR 22, 27: the "Analysis" block of the asset detail: the latest result, the score by review, what changed
// since the previous review, "See answer history" and "Groups of this asset".
function useMatrixSectionViewModel(asset: InvestmentAssetDetail) {
  const { openModal } = useModalNavigation();
  const owners = useOwners().data;
  const readOnlyScope = useReadOnlyScope(owners, asset.ownerId);
  const analysis = useQuery<MatrixAnalysis>({
    cacheKey: investmentKeys.assetAnalysis(asset.id),
    fetch: async () =>
      useCases.getInvestmentAssetAnalysisUseCase.execute(asset.id),
  });
  const data = analysis.data;

  return {
    data,
    hasGroups: !!data && data.groups.some((group) => group.linked),
    onChooseGroups: readOnlyScope.guard(() =>
      openModal("investment_asset_groups", { assetId: asset.id }),
    ),
    onOpenHistory: () =>
      router.push(`/investments/asset/${asset.id}/matrix-history` as never),
    readOnly: readOnlyScope.readOnly,
    // Hidden until the API answers, and when the owner has no group of this class and nothing was ever answered.
    visible: !!data && (data.groups.length > 0 || data.latest !== null),
  };
}
