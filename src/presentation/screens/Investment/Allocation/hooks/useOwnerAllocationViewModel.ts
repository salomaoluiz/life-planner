import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  clampScore,
  furthestFromTarget,
  toClassRows,
} from "../models/allocationModel";

export type OwnerAllocationVM = ReturnType<typeof useOwnerAllocationViewModel>;

export default useOwnerAllocationViewModel;

// Spec 139: the allocation of ONE owner; "All" shows one of these per owner.
function useOwnerAllocationViewModel(ownerId: string) {
  const { openModal } = useModalNavigation();
  const owners = useOwners().data;
  const readOnlyScope = useReadOnlyScope(owners, ownerId);
  const [amountCents, setAmountCents] = useState(0);
  const [amountError, setAmountError] = useState(false);
  const [classPicked, setClassPicked] = useState<InvestmentAssetClass>();
  const [drafts, setDrafts] = useState<Record<string, number>>({});

  const allocation = useQuery<InvestmentAllocation>({
    cacheKey: investmentKeys.allocation(ownerId),
    fetch: async () =>
      useCases.getInvestmentAllocationUseCase.execute({
        ownerId,
      }),
  });
  const scoreMutation = useMutation({
    cacheKey: [useCases.updateInvestmentAssetUseCase.uniqueName, "score"],
    fetch: useCases.updateInvestmentAssetUseCase.execute,
  });

  useEffect(() => {
    if (scoreMutation.status === "success") {
      // The typed score stays on screen until the refreshed allocation arrives (no flash of the old value).
      void invalidateInvestments().then(() => setDrafts({}));
    }
  }, [scoreMutation.status]);

  const data = allocation.data;
  const classRows = useMemo(() => (data ? toClassRows(data) : []), [data]);
  const hasTargets = classRows.some((row) => row.targetBp !== null);
  const classesWithAssets = useMemo(
    () =>
      [...new Set((data?.assets ?? []).map((asset) => asset.assetClass))].sort(
        (a, b) =>
          classRows.findIndex((row) => row.assetClass === a) -
          classRows.findIndex((row) => row.assetClass === b),
      ),
    [data, classRows],
  );
  const selectedClass =
    classPicked && classesWithAssets.includes(classPicked)
      ? classPicked
      : classesWithAssets[0];
  const assets = (data?.assets ?? [])
    .filter((asset) => asset.assetClass === selectedClass)
    .map((asset) => ({
      ...asset,
      score: drafts[asset.assetId] ?? asset.score,
    }));

  // FR 8: typing only changes the draft; the score is saved (and the weights recalculated) when the field loses focus
  // or a step button is pressed.
  function onScoreChange(assetId: string, value: number) {
    setDrafts((current) => ({ ...current, [assetId]: clampScore(value) }));
  }
  function onScoreCommit(assetId: string, value: number) {
    const score = clampScore(value);

    setDrafts((current) => ({ ...current, [assetId]: score }));
    scoreMutation.mutate({ id: assetId, score });
  }

  return {
    allocation,
    amountCents,
    amountError,
    assets,
    classesWithAssets,
    classRows,
    furthest: furthestFromTarget(data?.classes ?? []),
    hasTargets,
    isEmpty: !!data && !hasTargets && data.assets.length === 0,
    onAmountChange(cents: number) {
      setAmountError(false);
      setAmountCents(cents);
    },
    onClassSelect: setClassPicked,
    onEditTargets: readOnlyScope.guard(() =>
      openModal("investment_allocation_targets", { ownerId }),
    ),
    onRetry: async () => allocation.refetch(),
    onScoreChange,
    onScoreCommit,
    onSeeRecommendation() {
      if (!amountCents) {
        setAmountError(true);

        return;
      }
      openModal("investment_contribution", {
        amountCents: String(amountCents),
        ownerId,
      });
    },
    readOnlyScope,
    selectedClass,
  };
}
