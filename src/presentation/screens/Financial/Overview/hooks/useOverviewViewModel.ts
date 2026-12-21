import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import {
  BalanceSeriesEntity,
  DashboardGranularity,
  DashboardSummaryEntity,
  DashboardTotalsEntity,
  DashboardType,
} from "@domain/entities/financial/DashboardEntity";
import { resolveFavoriteAccount } from "@domain/entities/financial/resolveFavoriteAccount";
import { TransactionQueryFilter } from "@domain/entities/financial/TransactionQueryFilter";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import {
  activeOwnerIds,
  ALL_OWNERS,
  archivedOwnerIds,
  buildOwnerFilterChoices,
} from "@screens/Financial/models/ownerOptions";
import { setPendingNavigation } from "@screens/Financial/Transactions/hooks/pendingNavigation";
import { setTransactionFilters } from "@screens/Financial/Transactions/hooks/useTransactionFilters";
import {
  activeGroups,
  toDateKey,
  toQueryFilter,
} from "@screens/Financial/Transactions/models/transactionFilters";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import toDrillThroughFilters from "../models/drillThrough";
import { defaultCurrency, keepOrDefault } from "../models/overviewFormat";
import {
  canShiftForward,
  defaultGranularity,
  granularityOptions,
  maxFutureDate,
  OverviewPeriod,
  OverviewPreset,
  periodForPreset,
  shiftCustomPeriod,
  shiftPresetPeriod,
} from "../models/overviewPeriod";
import useOverviewFilters from "./useOverviewFilters";

export type OverviewViewModel = ReturnType<typeof useOverviewViewModel>;

export type OverviewVM = ReturnType<typeof useOverviewViewModel>;

export interface ParentCategory {
  id: string;
  name: string;
  // The share of the type total and the amount, shown in the subcategories header.
  percent: string;
  value: number;
}
export default useOverviewViewModel;

function useOverviewViewModel() {
  const { openModal } = useModalNavigation();
  const isFocused = useIsFocused();
  const today = toDateKey(new Date());
  const filterStore = useOverviewFilters();
  const applied = filterStore.applied;

  const [ownerSelection, setOwnerSelection] = useState(ALL_OWNERS);
  const [preset, setPreset] = useState<
    "CUSTOM" | Exclude<OverviewPreset, "CUSTOM">
  >("1M");
  const [customPeriod, setCustomPeriod] = useState<OverviewPeriod>();
  // Steps from today for a fixed preset (spec 055 FR 4); the offset is not persisted.
  const [offset, setOffset] = useState(0);
  const [currencyChoice, setCurrencyChoice] = useState<string>();
  const [currency, setCurrency] = useState("BRL");
  const [granularityChoice, setGranularityChoice] =
    useState<DashboardGranularity>();
  const [type, setType] = useState<DashboardType>("EXPENSE");
  const [parent, setParent] = useState<ParentCategory>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<number>();
  const [selectedGroup, setSelectedGroup] = useState<number>();

  const ownersQuery = useOwners();
  const owners = ownersQuery.data;
  const ownerFilter =
    ownerSelection === ALL_OWNERS ||
    (owners ?? []).some((owner) => owner.id === ownerSelection)
      ? ownerSelection
      : ALL_OWNERS;
  const ownerIds = useMemo(
    () =>
      ownerFilter === ALL_OWNERS ? activeOwnerIds(owners ?? []) : [ownerFilter],
    [ownerFilter, owners],
  );
  const allOwnerIds = useMemo(
    () => (owners ?? []).map((owner) => owner.id),
    [owners],
  );
  const archivedIds = useMemo(() => archivedOwnerIds(owners ?? []), [owners]);
  const readOnlyScope = useReadOnlyScope(owners, ownerFilter);

  const period: OverviewPeriod =
    preset === "CUSTOM"
      ? (customPeriod ?? periodForPreset("1M", today))
      : shiftPresetPeriod(preset, today, offset);
  const nextPeriod: OverviewPeriod =
    preset === "CUSTOM"
      ? shiftCustomPeriod(period, 1)
      : shiftPresetPeriod(preset, today, offset + 1);
  const canGoNext = canShiftForward(nextPeriod, today);
  const granularity =
    granularityChoice ?? defaultGranularity(period.from, period.to);
  const options = granularityOptions(period.from, period.to);
  const effectiveGranularity = options.find(
    (option) => option.value === granularity,
  )?.enabled
    ? granularity
    : defaultGranularity(period.from, period.to);

  const queryFilter = useMemo<TransactionQueryFilter>(
    () => ({ ...toQueryFilter(applied), from: undefined, to: undefined }),
    [applied],
  );
  const base = {
    currency,
    filter: queryFilter,
    from: period.from,
    ownerIds,
    source: applied.origin,
    to: period.to,
  };
  const baseKey = JSON.stringify(base);
  const enabled = !!owners && ownerIds.length > 0;

  // Spec 094: the accounts tell which one is the favorite. Same key and fetch as the filter options and the forms, so
  // the list is requested once for all of them; the owner filter is applied here.
  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(),
    enabled: !!owners && allOwnerIds.length > 0,
    fetch: async () =>
      useCases.getFinancialAccountsUseCase.execute(allOwnerIds),
  });

  const summary = useQuery<DashboardSummaryEntity>({
    cacheKey: [
      useCases.getFinancialDashboardSummaryUseCase.uniqueName,
      baseKey,
    ],
    enabled,
    fetch: async () =>
      useCases.getFinancialDashboardSummaryUseCase.execute(base),
  });
  const balance = useQuery<BalanceSeriesEntity>({
    cacheKey: [
      useCases.getFinancialBalanceSeriesUseCase.uniqueName,
      baseKey,
      effectiveGranularity,
    ],
    enabled,
    fetch: async () =>
      useCases.getFinancialBalanceSeriesUseCase.execute({
        ...base,
        granularity: effectiveGranularity,
      }),
  });
  const periodTotals = useQuery<DashboardTotalsEntity>({
    cacheKey: [
      useCases.getFinancialTotalsUseCase.uniqueName,
      "PERIOD",
      baseKey,
    ],
    enabled,
    fetch: async () =>
      useCases.getFinancialTotalsUseCase.execute({
        ...base,
        groupBy: "PERIOD",
      }),
  });
  const categoryTotals = useQuery<DashboardTotalsEntity>({
    cacheKey: [
      useCases.getFinancialTotalsUseCase.uniqueName,
      "CATEGORY",
      baseKey,
      type,
      parent?.id ?? "",
    ],
    enabled,
    fetch: async () =>
      useCases.getFinancialTotalsUseCase.execute({
        ...base,
        groupBy: "CATEGORY",
        parentId: parent?.id,
        type,
      }),
  });
  const tagTotals = useQuery<DashboardTotalsEntity>({
    cacheKey: [
      useCases.getFinancialTotalsUseCase.uniqueName,
      "TAG",
      baseKey,
      type,
    ],
    enabled,
    fetch: async () =>
      useCases.getFinancialTotalsUseCase.execute({
        ...base,
        groupBy: "TAG",
        type,
      }),
  });

  // The currency: the default (most accounts) until the user picks one; a pick stays while it still exists.
  const currencies = summary.data?.currencies;

  useEffect(() => {
    if (!currencies || currencies.length === 0) {
      return;
    }

    const next = currencyChoice
      ? keepOrDefault(currencyChoice, currencies)
      : defaultCurrency(currencies);

    if (next !== currency) {
      setCurrency(next);
    }
  }, [currencies, currencyChoice]);

  // The favorite is highlighted only while it is inside the scope, the account filter and the currency shown.
  const favorite = resolveFavoriteAccount(
    (accounts.data ?? []).filter((account) =>
      ownerIds.includes(account.ownerId),
    ),
    {
      accountIds: filterStore.filters.accountIds,
      currency: currency as CurrencyCode,
    },
  );

  // Back on screen: the numbers move with every write made elsewhere.
  const firstFocus = useRef(true);

  useEffect(() => {
    if (!isFocused) {
      return;
    }
    if (firstFocus.current) {
      firstFocus.current = false;

      return;
    }
    summary.refetch();
    balance.refetch();
    periodTotals.refetch();
    categoryTotals.refetch();
    tagTotals.refetch();
  }, [isFocused]);

  useEffect(() => {
    setSelectedPoint(undefined);
  }, [baseKey, effectiveGranularity]);
  useEffect(() => {
    setSelectedGroup(undefined);
  }, [baseKey]);
  // A new scope, period or filter closes the subcategories view.
  useEffect(() => {
    setParent(undefined);
  }, [baseKey, type]);

  function openTransactions(pick: { categoryId?: string; tagId?: string }) {
    setTransactionFilters(toDrillThroughFilters(applied, period, pick));
    setPendingNavigation({ scope: ownerFilter, type });
    router.push("/financial/transaction" as never);
  }

  const filtersActive =
    activeGroups(filterStore.filters).length > 0 ||
    applied.search.trim() !== "";
  const noTransactions =
    periodTotals.status === "success" &&
    periodTotals.data?.groupBy === "PERIOD" &&
    periodTotals.data.items.every(
      (item) =>
        item.income.realized +
          item.income.projected +
          item.expense.realized +
          item.expense.projected ===
        0,
    );

  return {
    allOwnerIds,
    archivedOwnerIds: archivedIds,
    balance,
    canGoNext,
    categoryTotals,
    currencies: currencies ?? [],
    currency,
    customOpen,
    customPeriod,
    effectiveGranularity,
    favorite,
    filtersActive,
    filtersOpen,
    filterStore,
    granularityOptions: options,
    limitDate: maxFutureDate(today),
    noTransactions,
    onApplyCustomPeriod(next: OverviewPeriod) {
      setCustomPeriod(next);
      setOffset(0);
      setPreset("CUSTOM");
      setCustomOpen(false);
    },
    onBack: () => setParent(undefined),
    onBackToToday: () => setOffset(0),
    onCategoryPress(
      id: string,
      name: string,
      hasChildren: boolean,
      share: { percent: string; value: number },
    ) {
      if (hasChildren && !parent) {
        setParent({ id, name, ...share });

        return;
      }
      openTransactions({ categoryId: id });
    },
    onCurrencyChange(code: string) {
      setCurrencyChoice(code);
      setCurrency(code);
    },
    onCustomClose: () => setCustomOpen(false),
    onFiltersClose: () => setFiltersOpen(false),
    onFiltersOpen: () => setFiltersOpen(true),
    onGranularityChange: (value: DashboardGranularity) =>
      setGranularityChoice(value),
    // Spec 166 FR 14: the bucket "To record without category" opens the inbox screen.
    onInboxBucketPress: () => router.push("/financial/inbox" as never),
    onNewTransaction: () => openModal("add_new_transaction"),
    onNextPeriod() {
      if (!canGoNext) {
        return;
      }
      if (preset === "CUSTOM") {
        setCustomPeriod(nextPeriod);

        return;
      }
      setOffset(offset + 1);
    },
    onOpenParentTransactions: () =>
      parent && openTransactions({ categoryId: parent.id }),
    onOwnerFilterChange: setOwnerSelection,
    onPresetChange(value: string) {
      if (value === "CUSTOM") {
        setCustomOpen(true);

        return;
      }
      setOffset(0);
      setPreset(value as Exclude<OverviewPreset, "CUSTOM">);
    },
    // Pressing Custom again reopens its sheet; a fixed preset goes back to today (spec 055 FR 7).
    onPresetReselect(value: string) {
      if (value === "CUSTOM") {
        setCustomOpen(true);

        return;
      }
      setOffset(0);
    },
    onPreviousPeriod() {
      if (preset === "CUSTOM") {
        setCustomPeriod(shiftCustomPeriod(period, -1));

        return;
      }
      setOffset(offset - 1);
    },
    onTagPress: (id: string) => openTransactions({ tagId: id }),
    onTypeChange: (value: DashboardType) => setType(value),
    ownerChoices: buildOwnerFilterChoices(owners ?? []),
    ownerFilter,
    ownerIds,
    parent,
    period,
    periodTotals,
    preset,
    readOnlyScope,
    selectedGroup,
    selectedPoint,
    setSelectedGroup,
    setSelectedPoint,
    showToday: preset !== "CUSTOM" && offset !== 0,
    summary,
    tagTotals,
    today,
    type,
  };
}
