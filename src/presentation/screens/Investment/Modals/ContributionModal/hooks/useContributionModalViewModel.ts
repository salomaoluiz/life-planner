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
import {
  parseMoneyToCents,
  purchaseQuantity,
} from "@screens/Investment/Allocation/models/allocationModel";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

// FR 17 / section 8: the simulation re-runs this long after the last change.
const DEBOUNCE_MS = 400;
const MAX_CHOICES = [1, 2, 3] as const;

export type ContributionModalVM = ReturnType<
  typeof useContributionModalViewModel
>;

export default useContributionModalViewModel;

function moneyText(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

// Spec 139 FR 9-19 and the "Where to invest" artboards: amount and settings on the left, the blocks and the
// "how the portfolio looks" table on the right.
function useContributionModalViewModel() {
  const { closeModal, openModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    amountCents?: string;
    ownerId: string;
  }>();
  const [amountText, setAmountText] = useState(
    params.amountCents ? moneyText(Number(params.amountCents)) : "",
  );
  const [maxAssets, setMaxAssets] = useState<number>();
  const [minBlockText, setMinBlockText] = useState<string>();
  const [debounced, setDebounced] = useState({
    amount: amountText,
    max: maxAssets,
    min: minBlockText,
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
  const minBlockCents = parseMoneyToCents(
    minBlockText ?? moneyText(settings?.minBlockCents ?? 50000),
  );
  const amountCents = parseMoneyToCents(debounced.amount);
  const typedMin = parseMoneyToCents(
    debounced.min ?? moneyText(settings?.minBlockCents ?? 50000),
  );
  const minBlock = typedMin ?? 0;

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setDebounced({ amount: amountText, max: maxAssets, min: minBlockText }),
      DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [amountText, maxAssets, minBlockText]);

  const simulation = useQuery<InvestmentContribution>({
    cacheKey: investmentKeys.contribution(
      JSON.stringify({
        amountCents,
        max: debounced.max ?? settings?.maxAssets,
        min: minBlock,
        ownerId: params.ownerId,
      }),
    ),
    enabled: !!amountCents && !!settings,
    fetch: async () =>
      useCases.simulateInvestmentContributionUseCase.execute({
        amountCents: amountCents as number,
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
      debounced.min !== undefined &&
      typedMin !== null &&
      typedMin !== settings?.minBlockCents;

    if (settings && (changedMax || changedMin)) {
      saveSettings.mutate({
        maxAssets: debounced.max ?? settings.maxAssets,
        minBlockCents: typedMin ?? settings.minBlockCents,
        ownerId: params.ownerId,
      });
    }
  }, [debounced.max, debounced.min]);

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
    amountError:
      amountText.trim() !== "" && parseMoneyToCents(amountText) === null,
    amountText,
    blocks,
    hasAmount: !!amountCents,
    isLoading:
      (allocation.isFetching && !settings) ||
      (simulation.isFetching && !result),
    isNotFound: !!allocation.error && !settings,
    isUnavailable: !!simulation.error && !result,
    max,
    maxChoices: MAX_CHOICES,
    minBlockError: minBlockText !== undefined && minBlockCents === null,
    minBlockText: minBlockText ?? moneyText(settings?.minBlockCents ?? 50000),
    notices: result?.notices ?? [],
    onAmountChange: setAmountText,
    onClose: closeModal,
    onExisting() {
      closeModal();
      router.push("/investments");
    },
    onMaxChange: (value: number) => setMaxAssets(value),
    onMinBlockChange: setMinBlockText,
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
