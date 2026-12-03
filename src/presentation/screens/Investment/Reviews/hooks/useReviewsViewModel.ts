import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentReviews } from "@domain/entities/investment/ReviewEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import {
  activeOwnerIds,
  ALL_OWNERS,
  buildOwnerFilterChoices,
} from "@screens/Financial/models/ownerOptions";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  agendaDots,
  badgeOf,
  localToday,
  monthLabels,
  windowDays,
} from "../models/reviewsModel";

export type ReviewsVM = ReturnType<typeof useReviewsViewModel>;

export default useReviewsViewModel;

interface PostponedToast {
  assetId: string;
  date: string;
  name: string;
}

// Spec 141 FR 21, 25: the Reviews section works on ONE owner (like 139): "All" asks to pick one, unless the user has
// a single owner. The featured asset, the queue and the agenda come from one call.
function useReviewsViewModel() {
  const { openModal } = useModalNavigation();
  const [ownerSelection, setOwnerSelection] = useInvestmentOwnerFilter();
  const owners = useOwners().data;
  const active = useMemo(() => activeOwnerIds(owners ?? []), [owners]);
  const ownerFilter =
    ownerSelection === ALL_OWNERS ||
    (owners ?? []).some((owner) => owner.id === ownerSelection)
      ? ownerSelection
      : ALL_OWNERS;
  const onlyOwner = active.length === 1 ? active[0] : undefined;
  const ownerId = ownerFilter === ALL_OWNERS ? onlyOwner : ownerFilter;
  const readOnlyScope = useReadOnlyScope(owners, ownerId ?? "");
  const [toast, setToast] = useState<PostponedToast>();

  const reviews = useQuery<InvestmentReviews>({
    cacheKey: investmentKeys.reviews(ownerId ?? "none"),
    enabled: !!ownerId,
    fetch: async () =>
      useCases.getInvestmentReviewsUseCase.execute({
        ownerId: ownerId as string,
      }),
  });
  const postpone = useMutation({
    cacheKey: [useCases.postponeInvestmentReviewUseCase.uniqueName],
    fetch: useCases.postponeInvestmentReviewUseCase.execute,
  });
  const undo = useMutation({
    cacheKey: [useCases.undoPostponeInvestmentReviewUseCase.uniqueName],
    fetch: useCases.undoPostponeInvestmentReviewUseCase.execute,
  });

  useEffect(() => {
    if (postpone.status === "success" && postpone.data) {
      const featured = reviews.data?.featured;

      setToast({
        assetId: featured?.asset.id ?? "",
        date: postpone.data.nextReviewOn,
        name: featured?.asset.ticker ?? featured?.asset.name ?? "",
      });
      void invalidateInvestments();
      postpone.reset();
    }
  }, [postpone.status]);
  useEffect(() => {
    if (undo.status === "success") {
      setToast(undefined);
      void invalidateInvestments();
      undo.reset();
    }
  }, [undo.status]);

  const data = reviews.data;
  const today = localToday();
  const months = data?.settings.windowMonths ?? 6;
  const featured = data?.featured ?? null;

  return {
    agenda: useMemo(
      () => (data ? agendaDots(data.agenda, today, months) : []),
      [data, months, today],
    ),
    badge: featured ? badgeOf(featured.daysUntilDue) : null,
    data,
    featured,
    isDisabled: !!data && !data.settings.enabled,
    isEmpty: !!data && data.settings.enabled && data.counts.total === 0,
    isError: reviews.status === "error" && !data,
    isLoading: !!ownerId && !data && reviews.status !== "error",
    monthNames: (localeTag: string) => monthLabels(today, months, localeTag),
    months,
    needsOwner: !ownerId,
    onOpenAsset: (assetId: string) =>
      router.push(`/investments/asset/${assetId}` as never),
    onOwnerFilterChange: setOwnerSelection,
    onPostpone: readOnlyScope.guard((assetId: string) =>
      postpone.mutate({ assetId }),
    ),
    onRetry: async () => reviews.refetch(),
    onReview: readOnlyScope.guard((assetId: string) =>
      openModal("investment_review", { assetId, ownerId }),
    ),
    onSettings: readOnlyScope.guard(() =>
      openModal("investment_review_settings", { ownerId }),
    ),
    onToastHide: () => setToast(undefined),
    onUndo: () => {
      if (toast) {
        undo.mutate(toast.assetId);
      }
    },
    ownerChoices: buildOwnerFilterChoices(owners ?? []),
    ownerFilter,
    ownerId,
    readOnlyScope,
    toast,
    today,
    windowTotalDays: windowDays(today, months),
  };
}
