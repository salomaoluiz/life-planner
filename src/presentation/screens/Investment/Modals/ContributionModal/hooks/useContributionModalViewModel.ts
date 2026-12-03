import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  InvestmentAllocation,
  InvestmentContribution,
  InvestmentContributionBlock,
} from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { purchaseQuantity } from "@screens/Investment/Allocation/models/allocationModel";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

// FR 17 / section 8: the simulation re-runs this long after the last change.
const DEBOUNCE_MS = 400;
const MAX_CHOICES = [1, 2, 3] as const;

export type ContributionModalVM = ReturnType<
  typeof useContributionModalViewModel
>;

export default useContributionModalViewModel;

// Spec 139 FR 9-19 and the "Where to invest" artboards: amount and settings on the left, the blocks and the
// "how the portfolio looks" table on the right.
function useContributionModalViewModel() {
  const { closeModal, openModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    amountCents?: string;
    ownerId: string;
  }>();
  const [amountCents, setAmountCents] = useState(
    Number(params.amountCents ?? 0),
  );
  const [maxAssets, setMaxAssets] = useState<number>();
  const [minBlockTyped, setMinBlockTyped] = useState<number>();
  const [debounced, setDebounced] = useState({
    amount: amountCents,
    max: maxAssets,
    min: minBlockTyped,
  });

  const allocation = useQuery<InvestmentAllocation>({
    cacheKey: investmentKeys.allocation(params.ownerId),
    fetch: async () =>
      useCases.getInvestmentAllocationUseCase.execute({
        ownerId: params.ownerId,
      }),
  });
  const settings = allocation.data?.settings;
  const max = maxAssets ?? settings?.maxAssets ?? 2;
  const minBlockCents = minBlockTyped ?? settings?.minBlockCents ?? 50000;
  const simulatedAmount = debounced.amount;
  const minBlock = debounced.min ?? settings?.minBlockCents ?? 50000;

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setDebounced({
          amount: amountCents,
          max: maxAssets,
          min: minBlockTyped,
        }),
      DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [amountCents, maxAssets, minBlockTyped]);

  const simulation = useQuery<InvestmentContribution>({
    cacheKey: investmentKeys.contribution(
      JSON.stringify({
        amountCents: simulatedAmount,
        max: debounced.max ?? settings?.maxAssets,
        min: minBlock,
        ownerId: params.ownerId,
      }),
    ),
    enabled: !!simulatedAmount && !!settings,
    fetch: async () =>
      useCases.simulateInvestmentContributionUseCase.execute({
        amountCents: simulatedAmount,
        maxAssets: debounced.max ?? settings?.maxAssets,
        minBlockCents: minBlock,
        ownerId: params.ownerId,
      }),
  });
  const saveSettings = useMutation({
    cacheKey: [useCases.setInvestmentContributionSettingsUseCase.uniqueName],
    fetch: useCases.setInvestmentContributionSettingsUseCase.execute,
  });

  // FR 17: what the owner changes is remembered for the owner (a read-only family just keeps the typed value).
  useEffect(() => {
    const changedMax =
      debounced.max !== undefined && debounced.max !== settings?.maxAssets;
    const changedMin =
      debounced.min !== undefined && debounced.min !== settings?.minBlockCents;

    if (settings && (changedMax || changedMin)) {
      saveSettings.mutate({
        maxAssets: debounced.max ?? settings.maxAssets,
        minBlockCents: debounced.min ?? settings.minBlockCents,
        ownerId: params.ownerId,
      });
    }
  }, [debounced.max, debounced.min]);

  // The result on screen belongs to the values being typed: until the debounce and the request catch up it is stale.
  const isCalculating =
    amountCents !== debounced.amount ||
    maxAssets !== debounced.max ||
    minBlockTyped !== debounced.min ||
    (simulation.isFetching && !!amountCents);
  const result = simulation.data;
  const blocks = useMemo(() => result?.blocks ?? [], [result]);

  function onRecord(block: InvestmentContributionBlock) {
    if (block.kind !== "ASSET" || !block.assetId || !block.unitPrice) {
      return;
    }
    openModal("investment_operation", {
      assetId: block.assetId,
      quantity: purchaseQuantity(block),
      unitPrice: block.unitPrice.value,
    });
  }

  return {
    after: result?.after ?? [],
    amountCents,
    blocks,
    hasAmount: !!simulatedAmount,
    isCalculating,
    isLoading:
      (allocation.isFetching && !settings) ||
      (simulation.isFetching && !result),
    isNotFound: !!allocation.error && !settings,
    isUnavailable: !!simulation.error && !result,
    max,
    maxChoices: MAX_CHOICES,
    minBlockCents,
    notices: result?.notices ?? [],
    onAmountChange: setAmountCents,
    onClose: closeModal,
    onExisting() {
      closeModal();
      router.push("/investments");
    },
    onMaxChange: (value: number) => setMaxAssets(value),
    onMinBlockChange: setMinBlockTyped,
    onNewTitle(assetClass: InvestmentAssetClass) {
      openModal(
        assetClass === InvestmentAssetClass.FIXED_INCOME
          ? "investment_fixed_income"
          : "investment_asset",
        { ownerId: params.ownerId },
      );
    },
    onRecord,
    stale: result?.quotes.stale ?? false,
  };
}
