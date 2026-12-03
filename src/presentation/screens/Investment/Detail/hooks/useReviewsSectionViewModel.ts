import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import {
  InvestmentAssetReviews,
  InvestmentReview,
} from "@domain/entities/investment/ReviewEntities";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type ReviewsSectionVM = ReturnType<typeof useReviewsSectionViewModel>;

export default useReviewsSectionViewModel;

// Spec 141 FR 24: the "Reviews" block of the asset detail: the next date, "Review now" and the history with its
// older pages ("Load more").
function useReviewsSectionViewModel(asset: InvestmentAssetDetail) {
  const { openModal } = useModalNavigation();
  const owners = useOwners().data;
  const readOnlyScope = useReadOnlyScope(owners, asset.ownerId);
  const [older, setOlder] = useState<InvestmentReview[]>([]);
  const [cursor, setCursor] = useState<null | string>();
  const [loadingMore, setLoadingMore] = useState(false);

  const first = useQuery<InvestmentAssetReviews>({
    cacheKey: investmentKeys.assetReviews(asset.id),
    fetch: async () =>
      useCases.getInvestmentAssetReviewsUseCase.execute({ assetId: asset.id }),
  });

  useEffect(() => {
    setOlder([]);
    setCursor(undefined);
  }, [first.data]);

  const data = first.data;
  const nextCursor = cursor === undefined ? (data?.nextCursor ?? null) : cursor;
  const items = [...(data?.items ?? []), ...older];

  async function onLoadMore() {
    if (!nextCursor || loadingMore) {
      return;
    }

    setLoadingMore(true);

    try {
      const page = await useCases.getInvestmentAssetReviewsUseCase.execute({
        assetId: asset.id,
        cursor: nextCursor,
      });

      setOlder((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    canLoadMore: !!nextCursor,
    enabled: !!data?.enabled,
    isLoadingMore: loadingMore,
    items,
    nextReviewOn: data?.nextReviewOn ?? null,
    onLoadMore,
    onReviewNow: readOnlyScope.guard(() =>
      openModal("investment_review", {
        assetId: asset.id,
        ownerId: asset.ownerId,
      }),
    ),
    readOnly: readOnlyScope.readOnly,
    // Hidden while reviews are off and there is nothing to read.
    visible: !!data && (data.enabled || data.items.length > 0),
  };
}
