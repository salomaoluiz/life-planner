import { useEffect, useMemo, useRef, useState } from "react";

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
  parseMoneyToCents,
  toClassRows,
} from "../models/allocationModel";

// FR 8: a score change is saved this long after the last tap.
const SCORE_DEBOUNCE_MS = 600;

export type OwnerAllocationVM = ReturnType<typeof useOwnerAllocationViewModel>;

export default useOwnerAllocationViewModel;

// Spec 139: the allocation of ONE owner; "All" shows one of these per owner.
function useOwnerAllocationViewModel(ownerId: string) {
  const { openModal } = useModalNavigation();
  const owners = useOwners().data;
  const readOnlyScope = useReadOnlyScope(owners, ownerId);
  const [amountText, setAmountText] = useState("");
  const [amountError, setAmountError] = useState(false);
  const [classPicked, setClassPicked] = useState<InvestmentAssetClass>();
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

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
    onAmountChange(value: string) {
      setAmountError(false);
      setAmountText(value);
    },
    onClassSelect: setClassPicked,
    onEditTargets: readOnlyScope.guard(() =>
      openModal("investment_allocation_targets", { ownerId }),
    ),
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
    readOnlyScope,
    selectedClass,
  };
}
