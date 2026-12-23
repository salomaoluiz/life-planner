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

// Spec 170 FR 22: a limit is a percent from 0.01 to 100 (1..10000 bp); blank = no limit, NaN = invalid.
function parseLimitBp(text: string): null | number {
  const bp = parsePercentToBp(text);

  return bp !== null && !Number.isNaN(bp) && bp < 1 ? Number.NaN : bp;
}

function textOf(bp: null | number | undefined): string {
  return bp === null || bp === undefined
    ? ""
    : String(bp / 100).replace(".", ",");
}

// Spec 139 FR 1-2 and the "Edit targets" artboards: a percent per class (blank = outside the calculation) that must
// add up to 100%, with a stacked preview. Spec 170 FR 22 adds the two optional limits: the share one asset may take
// of the portfolio (saved with the contribution settings) and of each class (saved with the targets).
function useAllocationTargetsModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ ownerId: string }>();
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [typedMax, setTypedMax] = useState<Record<string, string>>({});
  const [typedPortfolio, setTypedPortfolio] = useState<string>();
  const [saveSettings, setSaveSettings] = useState(false);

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

  const settingsMutation = useMutation({
    cacheKey: [useCases.setInvestmentContributionSettingsUseCase.uniqueName],
    fetch: useCases.setInvestmentContributionSettingsUseCase.execute,
  });

  useEffect(() => {
    if (
      mutation.status === "success" &&
      (!saveSettings || settingsMutation.status === "success")
    ) {
      void invalidateInvestments();
      closeModal();
    }
  }, [mutation.status, settingsMutation.status]);

  const classes = allocation.data?.classes;
  const rows = useMemo(
    () =>
      (classes ?? []).map((item) => {
        const text = typed[item.assetClass] ?? textOf(item.targetBp);
        const bp = parsePercentToBp(text);
        const maxText =
          typedMax[item.assetClass] ?? textOf(item.maxAssetInClassBp);
        const maxBp = parseLimitBp(maxText);

        return {
          assetClass: item.assetClass,
          bp,
          currentBp: item.currentBp,
          invalid: Number.isNaN(bp),
          maxBp,
          maxInvalid: Number.isNaN(maxBp),
          maxText,
          text,
        };
      }),
    [classes, typed, typedMax],
  );
  const savedPortfolioBp =
    allocation.data?.settings.maxAssetPortfolioBp ?? null;
  const portfolioText = typedPortfolio ?? textOf(savedPortfolioBp);
  const portfolioBp = parseLimitBp(portfolioText);
  const portfolioInvalid = Number.isNaN(portfolioBp);
  const sumBp = rows.reduce(
    (sum, row) => sum + (row.bp === null || Number.isNaN(row.bp) ? 0 : row.bp),
    0,
  );
  const hasInvalid = rows.some((row) => row.invalid);
  const hasInvalidLimit =
    portfolioInvalid || rows.some((row) => row.maxInvalid);
  // 100%, or nothing at all (clears the targets).
  const canSave =
    !hasInvalid && !hasInvalidLimit && (sumBp === TOTAL_BP || sumBp === 0);

  function onSave() {
    if (!canSave || !allocation.data) {
      return;
    }

    // The portfolio limit lives with the contribution settings: only sent when it changed.
    const changedPortfolio = portfolioBp !== savedPortfolioBp;

    setSaveSettings(changedPortfolio);
    if (changedPortfolio) {
      settingsMutation.mutate({
        maxAssetPortfolioBp: portfolioBp,
        maxAssets: allocation.data.settings.maxAssets,
        minBlockCents: allocation.data.settings.minBlockCents,
        ownerId: params.ownerId,
      });
    }
    mutation.mutate({
      ownerId: params.ownerId,
      targets: rows
        .filter((row) => row.bp !== null && !Number.isNaN(row.bp))
        .map((row) => ({
          assetClass: row.assetClass as InvestmentAssetClass,
          maxAssetInClassBp: row.maxBp,
          targetBp: row.bp as number,
        })),
    });
  }

  return {
    canSave,
    failure: getInvestmentErrorMessage(
      mutation.error ?? settingsMutation.error,
    ),
    hasInvalid,
    hasInvalidLimit,
    isLoading: allocation.isFetching && !allocation.data,
    isNotFound: !!allocation.error && !allocation.data,
    isSaving: mutation.isFetching || settingsMutation.isFetching,
    missingBp: TOTAL_BP - sumBp,
    onChange: (assetClass: string, value: string) =>
      setTyped((current) => ({ ...current, [assetClass]: value })),
    onClose: closeModal,
    onMaxChange: (assetClass: string, value: string) =>
      setTypedMax((current) => ({ ...current, [assetClass]: value })),
    onPortfolioChange: setTypedPortfolio,
    onSave,
    portfolioInvalid,
    portfolioText,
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
