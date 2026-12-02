import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import StockDTO from "@application/dto/stock/StockDTO";
import { useCases } from "@application/useCases";
import { StockBrandRule } from "@domain/entities/errors";
import { StockGroupSuggestion } from "@domain/entities/stock/StockBrandEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import {
  initialInput,
  QuantityInput,
  toQuantity,
} from "@domain/entities/stock/stockQuantity";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { formatQuantity } from "@screens/Stock/models/quantityFormat";

export type GroupItemsVM = ReturnType<typeof useGroupItemsViewModel>;

export default useGroupItemsViewModel;

// The group the user is reviewing: the assistant's suggestion, or the manual one built from `itemId`.
interface Working {
  idealQuantity?: number;
  items: StockGroupSuggestion["items"];
  key: string;
  minQuantity?: number;
  suggestedName: string;
  sumMinQuantity?: number;
}

function useGroupItemsViewModel() {
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const params = useLocalSearchParams<{ itemId?: string; ownerId: string }>();
  const locale = getLocale().languageTag;
  const manual = !!params.itemId;

  const suggestions = useQuery<StockGroupSuggestion[]>({
    cacheKey: [
      useCases.getStockGroupSuggestionsUseCase.uniqueName,
      params.ownerId,
    ],
    enabled: !manual,
    fetch: async () =>
      useCases.getStockGroupSuggestionsUseCase.execute({
        ownerId: params.ownerId,
      }),
  });
  const items = useQuery<StockDTO[]>({
    cacheKey: [
      useCases.getStockItemsUseCase.uniqueName,
      "group",
      params.ownerId,
    ],
    enabled: manual,
    fetch: async () =>
      useCases.getStockItemsUseCase.execute({ ownerIds: [params.ownerId] }),
  });
  const merge = useMutation({
    cacheKey: [useCases.mergeStockItemsUseCase.uniqueName],
    fetch: useCases.mergeStockItemsUseCase.execute,
  });
  const dismiss = useMutation({
    cacheKey: [useCases.dismissStockGroupUseCase.uniqueName],
    fetch: useCases.dismissStockGroupUseCase.execute,
  });

  const [selectedKey, setSelectedKey] = useState<string>();
  const [unchecked, setUnchecked] = useState<Record<string, boolean>>({});
  const [checkedManual, setCheckedManual] = useState<Record<string, boolean>>(
    {},
  );
  const [name, setName] = useState<string>();
  const [min, setMin] = useState<QuantityInput>();
  const [ideal, setIdeal] = useState<QuantityInput>();

  const groups = useMemo<Working[]>(() => {
    if (manual) {
      const target = items.data?.find((item) => item.id === params.itemId);

      if (!target) {
        return [];
      }

      return [
        {
          idealQuantity: target.idealQuantity,
          items:
            items.data
              ?.filter((item) => item.unit === target.unit)
              .map((item) => ({
                id: item.id,
                idealQuantity: item.idealQuantity,
                minQuantity: item.minQuantity,
                name: item.description,
                quantity: item.quantity,
                unit: item.unit,
              })) ?? [],
          key: "manual",
          minQuantity: target.minQuantity,
          suggestedName: target.description,
        },
      ];
    }

    return suggestions.data ?? [];
  }, [manual, items.data, suggestions.data, params.itemId]);

  const group = groups.find((entry) => entry.key === selectedKey) ?? groups[0];
  const unit = (group?.items[0]?.unit ?? StockUnits.UNIT) as StockUnits;

  function isChecked(id: string) {
    if (manual) {
      return id === params.itemId || !!checkedManual[id];
    }

    return !unchecked[id];
  }

  const checked = (group?.items ?? []).filter((item) => isChecked(item.id));
  const target = manual
    ? checked.find((item) => item.id === params.itemId)
    : checked[0];
  const sources = checked.filter((item) => item.id !== target?.id);
  const typedName = name ?? group?.suggestedName ?? "";
  const minInput = min ?? initialInput(group?.minQuantity, unit);
  const idealInput = ideal ?? initialInput(group?.idealQuantity, unit);
  const sumHint =
    group?.sumMinQuantity === undefined
      ? undefined
      : {
          count: checked.filter((item) => item.minQuantity !== undefined)
            .length,
          sum: formatQuantity(group.sumMinQuantity, unit, locale),
        };

  useEffect(() => {
    if (merge.status === "success" || dismiss.status === "success") {
      void invalidateFetcherData([useCases.getStockItemsUseCase.uniqueName]);
      void invalidateFetcherData([useCases.getStockItemUseCase.uniqueName]);
      void invalidateFetcherData([
        useCases.getStockGroupSuggestionsUseCase.uniqueName,
      ]);

      if (manual || (groups.length <= 1 && merge.status === "success")) {
        closeModal();
      } else {
        setSelectedKey(undefined);
        setUnchecked({});
        setName(undefined);
        setMin(undefined);
        setIdeal(undefined);
        void suggestions.refetch();
        merge.reset?.();
        dismiss.reset?.();
      }
    }
  }, [merge.status, dismiss.status]);

  function onMerge() {
    if (!group || !target || sources.length === 0 || merge.isFetching) {
      return;
    }

    merge.mutate({
      idealQuantity: toQuantity(idealInput, unit) ?? null,
      minQuantity: toQuantity(minInput, unit) ?? null,
      name: typedName.trim() || undefined,
      ownerId: params.ownerId,
      sourceItemIds: sources.map((item) => item.id),
      targetItemId: target.id,
    });
  }

  function onDismiss() {
    if (group && !manual && !dismiss.isFetching) {
      dismiss.mutate({ key: group.key, ownerId: params.ownerId });
    }
  }

  function errorKey(): TranslationKeys | undefined {
    if (merge.status !== "error") {
      return undefined;
    }

    if (
      merge.error instanceof StockBrandRule &&
      (merge.error.reason === "MERGE_OWNER_MISMATCH" ||
        merge.error.reason === "MERGE_UNIT_MISMATCH")
    ) {
      return "stock.group.errors.mismatch";
    }

    return "stock.group.errors.generic";
  }

  return {
    checkedCount: checked.length,
    errorKey: errorKey(),
    group,
    groups,
    ideal: idealInput,
    isChecked,
    isDismissing: dismiss.isFetching,
    isLoading: manual
      ? items.isFetching && !items.data
      : suggestions.isFetching && !suggestions.data,
    isMerging: merge.isFetching,
    isTarget: (id: string) => id === target?.id,
    manual,
    min: minInput,
    name: typedName,
    onCheck: (id: string) => {
      if (manual) {
        setCheckedManual((current) => ({ ...current, [id]: !current[id] }));
      } else {
        setUnchecked((current) => ({ ...current, [id]: !current[id] }));
      }
    },
    onClose: () => closeModal(),
    onDismiss,
    onIdealChange: setIdeal,
    onMerge,
    onMinChange: setMin,
    onNameChange: setName,
    onSelect: (key: string) => {
      setSelectedKey(key);
      setUnchecked({});
      setName(undefined);
      setMin(undefined);
      setIdeal(undefined);
    },
    quantityText: (quantity: number) => formatQuantity(quantity, unit, locale),
    selectedKey: group?.key,
    sources: sources.length,
    sumHint,
    unit,
  };
}
