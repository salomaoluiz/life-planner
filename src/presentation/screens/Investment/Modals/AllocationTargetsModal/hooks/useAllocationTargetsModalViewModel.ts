import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { parsePercentToBp } from "@screens/Investment/Allocation/models/allocationModel";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

const TOTAL_BP = 10000;

export type AllocationTargetsModalVM = ReturnType<
  typeof useAllocationTargetsModalViewModel
>;

export default useAllocationTargetsModalViewModel;

function textOf(bp: null | number): string {
  return bp === null ? "" : String(bp / 100).replace(".", ",");
}

// Spec 139 FR 1-2 and the "Edit targets" artboards: a percent per class (blank = outside the calculation) that must
// add up to 100%, with a stacked preview.
function useAllocationTargetsModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ ownerId: string }>();
  const [typed, setTyped] = useState<Record<string, string>>({});

  const allocation = useQuery<InvestmentAllocation>({
    cacheKey: investmentKeys.allocation(params.ownerId),
    fetch: async () =>
      useCases.getInvestmentAllocationUseCase.execute({
        ownerId: params.ownerId,
      }),
  });
  const mutation = useMutation({
    cacheKey: [useCases.setInvestmentAllocationTargetsUseCase.uniqueName],
    fetch: useCases.setInvestmentAllocationTargetsUseCase.execute,
  });

  useEffect(() => {
    if (mutation.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [mutation.status]);

  const classes = allocation.data?.classes;
  const rows = useMemo(
    () =>
      (classes ?? []).map((item) => {
        const text = typed[item.assetClass] ?? textOf(item.targetBp);
        const bp = parsePercentToBp(text);

        return {
          assetClass: item.assetClass,
          bp,
          currentBp: item.currentBp,
          invalid: Number.isNaN(bp),
          text,
        };
      }),
    [classes, typed],
  );
  const sumBp = rows.reduce(
    (sum, row) => sum + (row.bp === null || Number.isNaN(row.bp) ? 0 : row.bp),
    0,
  );
  const hasInvalid = rows.some((row) => row.invalid);
  // 100%, or nothing at all (clears the targets).
  const canSave = !hasInvalid && (sumBp === TOTAL_BP || sumBp === 0);

  function onSave() {
    if (!canSave || !allocation.data) {
      return;
    }

    mutation.mutate({
      ownerId: params.ownerId,
      targets: rows
        .filter((row) => row.bp !== null && !Number.isNaN(row.bp))
        .map((row) => ({
          assetClass: row.assetClass as InvestmentAssetClass,
          targetBp: row.bp as number,
        })),
    });
  }

  return {
    canSave,
    failure: getInvestmentErrorMessage(mutation.error),
    hasInvalid,
    isLoading: allocation.isFetching && !allocation.data,
    isNotFound: !!allocation.error && !allocation.data,
    isSaving: mutation.isFetching,
    missingBp: TOTAL_BP - sumBp,
    onChange: (assetClass: string, value: string) =>
      setTyped((current) => ({ ...current, [assetClass]: value })),
    onClose: closeModal,
    onSave,
    preview: rows
      .filter((row) => row.bp !== null && !Number.isNaN(row.bp))
      .map((row) => ({
        assetClass: row.assetClass,
        share: Math.min(1, (row.bp as number) / TOTAL_BP),
      })),
    rows,
    sumBp,
  };
}
