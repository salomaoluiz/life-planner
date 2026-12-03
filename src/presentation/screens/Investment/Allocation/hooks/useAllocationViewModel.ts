import { useEffect, useMemo, useRef, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import {
  ALL_OWNERS,
  buildOwnerFilterChoices,
} from "@screens/Financial/models/ownerOptions";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  clampScore,
  furthestFromTarget,
  parseMoneyToCents,
  toClassRows,
} from "../models/allocationModel";

// FR 8: a score change is saved this long after the last tap.
const SCORE_DEBOUNCE_MS = 600;

export type AllocationVM = ReturnType<typeof useAllocationViewModel>;

export default useAllocationViewModel;

function useAllocationViewModel() {
  const { openModal } = useModalNavigation();
  const [ownerSelection, setOwnerSelection] = useInvestmentOwnerFilter();
  const owners = useOwners().data;
  const ownerFilter =
    ownerSelection === ALL_OWNERS ||
    (owners ?? []).some((owner) => owner.id === ownerSelection)
      ? ownerSelection
      : ALL_OWNERS;
  const ownerId = ownerFilter === ALL_OWNERS ? undefined : ownerFilter;
  const readOnlyScope = useReadOnlyScope(owners, ownerFilter);
  const [amountText, setAmountText] = useState("");
  const [amountError, setAmountError] = useState(false);
  const [classPicked, setClassPicked] = useState<InvestmentAssetClass>();
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const allocation = useQuery<InvestmentAllocation>({
    cacheKey: investmentKeys.allocation(ownerId ?? "none"),
    enabled: !!ownerId,
    fetch: async () =>
      useCases.getInvestmentAllocationUseCase.execute({
        ownerId: ownerId as string,
      }),
  });
  const scoreMutation = useMutation({
    cacheKey: [useCases.updateInvestmentAssetUseCase.uniqueName, "score"],
    fetch: useCases.updateInvestmentAssetUseCase.execute,
  });

  useEffect(() => {
    if (scoreMutation.status === "success") {
      setDrafts({});
      void invalidateInvestments();
    }
  }, [scoreMutation.status]);
  useEffect(
    () => () => {
      Object.values(timers.current).forEach(clearTimeout);
    },
    [],
  );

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

  function onScoreChange(assetId: string, value: number) {
    const score = clampScore(value);

    setDrafts((current) => ({ ...current, [assetId]: score }));
    clearTimeout(timers.current[assetId]);
    timers.current[assetId] = setTimeout(() => {
      scoreMutation.mutate({ id: assetId, score });
    }, SCORE_DEBOUNCE_MS);
  }

  return {
    allocation,
    amountError,
    amountText,
    assets,
    classesWithAssets,
    classRows,
    furthest: furthestFromTarget(data?.classes ?? []),
    hasTargets,
    isEmpty: !!data && !hasTargets && data.assets.length === 0,
    needsOwner: !ownerId,
    onAmountChange(value: string) {
      setAmountError(false);
      setAmountText(value);
    },
    onClassSelect: setClassPicked,
    onEditTargets: readOnlyScope.guard(() =>
      openModal("investment_allocation_targets", { ownerId }),
    ),
    onOwnerFilterChange: setOwnerSelection,
    onRetry: async () => allocation.refetch(),
    onScoreChange,
    onSeeRecommendation() {
      const cents = parseMoneyToCents(amountText);

      if (!cents) {
        setAmountError(true);

        return;
      }
      openModal("investment_contribution", {
        amountCents: String(cents),
        ownerId,
      });
    },
    ownerChoices: buildOwnerFilterChoices(owners ?? []),
    ownerFilter,
    readOnlyScope,
    selectedClass,
  };
}
