import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import DailyBalanceDTO from "@application/dto/financial/DailyBalanceDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import MonthSummaryDTO from "@application/dto/home/MonthSummaryDTO";
import StockAttentionDTO from "@application/dto/home/StockAttentionDTO";
import UpcomingDTO, {
  UpcomingItemDTO,
} from "@application/dto/home/UpcomingDTO";
import UserDTO from "@application/dto/user/UserDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { InboxItemNotOpen } from "@domain/entities/errors";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { resolveFavoriteAccount } from "@domain/entities/financial/resolveFavoriteAccount";
import { InvestmentsHomeSummary } from "@domain/entities/investment/InvestmentEntities";
import { RestockSummaryEntity } from "@domain/entities/stock/ShoppingListEntity";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { useBreakpoint } from "@presentation/theme";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import useIncludeInbox from "@screens/Financial/hooks/useIncludeInbox";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import useScreenCurrency from "@screens/Financial/hooks/useScreenCurrency";
import { setTransactionFilters } from "@screens/Financial/Transactions/hooks/useTransactionFilters";
import { EMPTY_FILTERS } from "@screens/Financial/Transactions/models/transactionFilters";
import { openInboxRecordModal } from "@screens/Financial/Transactions/pending/openTransactionModal";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import FinanceBalanceUIModel from "../models/FinanceBalanceUIModel";
import HomeHeaderUIModel from "../models/HomeHeaderUIModel";
import InboxGroupUIModel from "../models/InboxUIModel";
import inboxWithoutDestination from "../models/inboxWithoutDestination";
import InvestmentsSummaryUIModel from "../models/InvestmentsSummaryUIModel";
import LowestBalanceUIModel from "../models/LowestBalanceUIModel";
import {
  buildOwnerFilterOptions,
  normalizeSelection,
  resolveOwnerIds,
} from "../models/ownerFilter";
import ShoppingListSummaryUIModel from "../models/ShoppingListSummaryUIModel";
import StockAttentionUIModel from "../models/StockAttentionUIModel";
import UpcomingUIModel from "../models/UpcomingUIModel";
import { useHomeOwnerFilter } from "./homeOwnerFilterStore";
import useRoutineHomeViewModel from "./useRoutineHomeViewModel";
import useTravelHomeViewModel from "./useTravelHomeViewModel";

export interface BlockState<T> {
  data?: T;
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
}

export interface HomeInboxToast {
  durationMs: number;
  itemId?: string;
  messageKey: TranslationKeys;
  params?: Record<string, unknown>;
  undoable?: boolean;
}

export type HomeVM = ReturnType<typeof useHomeViewModel>;

// A block that needs several queries: loading until all arrive, an error when any fails with nothing to show.
function combineBlocks<U>(
  queries: { data?: unknown; error: unknown; refetch: () => unknown }[],
  ownersFailed: boolean,
  onOwnersRetry: () => unknown,
  build: () => U,
): BlockState<U> {
  const ready = queries.every((query) => !!query.data);
  const isError =
    ownersFailed || (!ready && queries.some((query) => !!query.error));

  return {
    data: ready && !ownersFailed ? build() : undefined,
    isError,
    isLoading: !isError && !ready,
    onRetry: () => {
      if (ownersFailed) {
        onOwnersRetry();
      } else {
        queries.forEach((query) => query.refetch());
      }
    },
  };
}

async function fetchAccounts(ownerIds: string[]) {
  return useCases.getFinancialAccountsUseCase.execute(ownerIds);
}

async function fetchBalances(
  ownerIds: string[],
  month: string,
  currency: CurrencyCode,
) {
  return useCases.getFinancialDailyBalancesUseCase.execute({
    currency,
    month,
    ownerIds,
  });
}

async function fetchInbox(ownerIds: string[]) {
  return useCases.getFinancialInboxItemsUseCase.execute({ ownerIds });
}

async function fetchInvestments(ownerIds: string[], today: string) {
  return useCases.getInvestmentsSummaryUseCase.execute({ ownerIds, today });
}

async function fetchStock(ownerIds: string[]) {
  return useCases.getStockAttentionUseCase.execute({ ownerIds });
}

async function fetchSummary(
  ownerIds: string[],
  month: Date,
  currency: CurrencyCode,
) {
  return useCases.getMonthSummaryUseCase.execute({
    currency,
    month,
    ownerIds,
  });
}

async function fetchUpcoming(ownerIds: string[]) {
  return useCases.getUpcomingItemsUseCase.execute({ ownerIds });
}

async function fetchUser() {
  return useCases.getUserUseCase.execute();
}

// The local calendar date (`YYYY-MM-DD`) the API counts the month and the maturities from.
function localDateKey(date: Date) {
  return `${monthKey(date)}-${String(date.getDate()).padStart(2, "0")}`;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// The first and last day (`YYYY-MM-DD`) of the month of a `YYYY-MM-DD` date.
function monthPeriod(dateKey: string) {
  const [year, month] = dateKey.split("-").map(Number);
  const last = new Date(year, month, 0).getDate();
  const key = dateKey.slice(0, 7);

  return { from: `${key}-01`, to: `${key}-${String(last).padStart(2, "0")}` };
}

function nextMonthKey(date: Date) {
  return monthKey(new Date(date.getFullYear(), date.getMonth() + 1, 1));
}

function toBlock<D, U>(
  query: { data?: D; error: unknown; refetch: () => unknown },
  ownersFailed: boolean,
  onOwnersRetry: () => unknown,
  build: (data: D) => U,
): BlockState<U> {
  const data = query.data;
  const isError = ownersFailed || (!!query.error && !data);

  return {
    data: data && !ownersFailed ? build(data) : undefined,
    isError,
    isLoading: !isError && !data,
    onRetry: () => {
      if (ownersFailed) {
        onOwnersRetry();
      } else {
        query.refetch();
      }
    },
  };
}

export default useHomeViewModel;

function useHomeViewModel() {
  const isFocused = useIsFocused();
  const breakpoint = useBreakpoint();
  const { getLocale } = useTranslationLocale();
  const { languageTag } = getLocale();
  const [storedSelection, setSelection] = useHomeOwnerFilter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inboxToast, setInboxToast] = useState<HomeInboxToast>();
  const [includeInbox] = useIncludeInbox();

  const now = new Date();

  const owners = useOwners();
  const user = useQuery<UserDTO>({
    cacheKey: [useCases.getUserUseCase.uniqueName],
    fetch: fetchUser,
    // The profile changes only through the user's own edits, which update it: never stale on its own.
    staleTime: Infinity,
  });

  const ownerList = owners.data ?? [];
  const selection = normalizeSelection(ownerList, storedSelection);
  const ownerIds = resolveOwnerIds(ownerList, selection);
  const ownersReady = !!owners.data;
  const ownersKey = ownerIds.join(",");
  const readOnlyScope = useReadOnlyScope(ownerList, selection);

  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchAccounts(ownerIds),
  });
  // Spec 103: one currency at a time; the dropdown only exists with active accounts in more than one currency.
  const screenCurrency = useScreenCurrency(accounts.data ?? []);
  const currency = screenCurrency.currency;

  const summary = useQuery<MonthSummaryDTO>({
    cacheKey: [
      ...financeKeys.summary.ofMonth(monthKey(now), "home"),
      ownersKey,
      currency,
    ],
    enabled: ownersReady,
    fetch: async () => fetchSummary(ownerIds, now, currency),
  });
  const investments = useQuery<InvestmentsHomeSummary>({
    cacheKey: investmentKeys.homeSummary(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchInvestments(ownerIds, localDateKey(now)),
  });
  const stock = useQuery<StockAttentionDTO>({
    cacheKey: [useCases.getStockAttentionUseCase.uniqueName, ownersKey],
    enabled: ownersReady,
    fetch: async () => fetchStock(ownerIds),
  });
  // Spec 118 FR 26: the lists the stock asked for (every readable owner, so not keyed by the Home owner filter).
  const shoppingList = useQuery<RestockSummaryEntity>({
    cacheKey: [useCases.getRestockSummaryUseCase.uniqueName],
    enabled: ownersReady,
    fetch: async () => useCases.getRestockSummaryUseCase.execute({}),
  });
  const balancesNow = useQuery<DailyBalanceDTO>({
    cacheKey: [
      ...financeKeys.dailyBalances.ofMonth(monthKey(now), "home"),
      ownersKey,
      currency,
    ],
    enabled: ownersReady,
    fetch: async () => fetchBalances(ownerIds, monthKey(now), currency),
  });
  const balancesNext = useQuery<DailyBalanceDTO>({
    cacheKey: [
      ...financeKeys.dailyBalances.ofMonth(nextMonthKey(now), "home"),
      ownersKey,
      currency,
    ],
    enabled: ownersReady,
    fetch: async () => fetchBalances(ownerIds, nextMonthKey(now), currency),
  });
  const upcoming = useQuery<UpcomingDTO>({
    cacheKey: financeKeys.upcoming.raw(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchUpcoming(ownerIds),
  });
  // Spec 165 FR 33: the open "To record" items of the owners shown on the Home (same owners as the 062 card).
  const inbox = useQuery<InboxListDTO>({
    cacheKey: financeKeys.inbox.list(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchInbox(ownerIds),
  });

  // Spec 154: the trip cards (own request, own states; the section hides on error).
  const travel = useTravelHomeViewModel({
    enabled: ownersReady,
    languageTag,
    ownerIds,
    ownersKey,
    today: localDateKey(now),
  });

  // Spec 181: the Routines card (own request, own states; the section hides on error).
  const routines = useRoutineHomeViewModel({
    enabled: ownersReady,
    ownerIds,
    ownersKey,
  });

  async function refetchAll() {
    await Promise.all([
      owners.refetch(),
      user.refetch(),
      ...(ownersReady
        ? [
            summary.refetch(),
            investments.refetch(),
            stock.refetch(),
            shoppingList.refetch(),
            accounts.refetch(),
            balancesNow.refetch(),
            balancesNext.refetch(),
            upcoming.refetch(),
            inbox.refetch(),
            travel.refetch(),
            routines.refetch(),
          ]
        : []),
    ]);
  }

  // Returning to Home only refreshes what went stale (the profile never does; disabled queries are skipped).
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([
        [useCases.getOwnersUseCase.uniqueName],
        financeKeys.summary.all(),
        [...investmentKeys.all(), "home-summary"],
        [useCases.getStockAttentionUseCase.uniqueName],
        [useCases.getRestockSummaryUseCase.uniqueName],
        financeKeys.accounts.all(),
        financeKeys.dailyBalances.all(),
        financeKeys.upcoming.all(),
        financeKeys.inbox.all(),
        travelKeys.allHome(),
        routineKeys.homes(),
      ]);
    }
  }, [isFocused]);

  async function onRefresh() {
    setIsRefreshing(true);
    try {
      await refetchAll();
    } finally {
      setIsRefreshing(false);
    }
  }

  // Spec 094: the favorite of the filter, when it is one of the accounts the balances cover (active, in the filter).
  const balanceAccountIds = new Set(
    (balancesNow.data?.accounts ?? []).map((account) => account.id),
  );
  const favorite = resolveFavoriteAccount(
    (accounts.data ?? []).filter((account) =>
      balanceAccountIds.has(account.id),
    ),
    { currency },
  );
  const ownersFailed = !!owners.error && !ownersReady;
  const balanceState = combineBlocks(
    [summary, balancesNow, accounts],
    ownersFailed,
    owners.refetch,
    () =>
      new FinanceBalanceUIModel(
        summary.data as MonthSummaryDTO,
        balancesNow.data as DailyBalanceDTO,
        accounts.data as AccountDTO[],
        now,
        languageTag,
        favorite,
      ),
  );
  const lowestState = combineBlocks(
    [balancesNow, balancesNext],
    ownersFailed,
    owners.refetch,
    () =>
      new LowestBalanceUIModel(
        balancesNow.data as DailyBalanceDTO,
        balancesNext.data as DailyBalanceDTO,
        now,
        languageTag,
        favorite && { id: favorite.id, name: favorite.name },
      ),
  );
  const investmentsState = toBlock(
    investments,
    ownersFailed,
    owners.refetch,
    (dto) => new InvestmentsSummaryUIModel(dto, now, languageTag),
  );
  const filterOptions = buildOwnerFilterOptions(ownerList);
  const stockState = toBlock(
    stock,
    ownersFailed,
    owners.refetch,
    (dto) => new StockAttentionUIModel(dto, ownerList),
  );
  const shoppingListState = toBlock(
    shoppingList,
    ownersFailed,
    owners.refetch,
    (dto) => new ShoppingListSummaryUIModel(dto, languageTag),
  );
  const upcomingState = toBlock(
    upcoming,
    ownersFailed,
    owners.refetch,
    (dto) => new UpcomingUIModel(dto, now, languageTag),
  );
  const inboxState = toBlock(
    inbox,
    ownersFailed,
    owners.refetch,
    (dto) =>
      new InboxGroupUIModel(dto, {
        accounts: accounts.data ?? [],
        languageTag,
      }),
  );

  const { openModal } = useModalNavigation();

  function push(
    path: string | { params: Record<string, string>; pathname: string },
  ) {
    router.push(path as never);
  }

  function onUpcomingItemPress(item: UpcomingItemDTO) {
    // Spec 115 FR 22: an income projected by an investment series opens its asset.
    if (item.investmentIncomeSeriesId && item.assetId) {
      push(`/investments/asset/${item.assetId}`);

      return;
    }
    if (item.kind === "PROJECTION") {
      openModal("add_new_transaction", {
        month: item.date.slice(0, 7),
        occurrenceNumber: String(item.occurrenceNumber),
        recurrenceId: item.recurrenceId as string,
      });

      return;
    }

    // Spec 119: a split is one item; it opens the form of the whole group.
    if (item.splitId) {
      openModal("add_new_transaction", { splitId: item.splitId });

      return;
    }

    openModal("add_new_transaction", { id: item.id });
  }

  // The transactions screen filtered by that card, on the month the invoice is due.
  function onInvoicePress(item: UpcomingItemDTO) {
    setTransactionFilters({
      ...EMPTY_FILTERS,
      cardIds: [item.creditCardId as string],
      origin: "CARD",
      period: monthPeriod(item.date),
    });
    push("/financial/transaction");
  }

  function onInboxRecord(item: InboxItemDTO) {
    readOnlyScope.guard((current: InboxItemDTO) =>
      openInboxRecordModal(current),
    )(item);
  }

  async function discardInboxItem(item: InboxItemDTO) {
    setInboxToast(undefined);
    try {
      await useCases.discardFinancialInboxItemUseCase.execute({
        id: item.id,
      });
      await invalidateInbox();
      setInboxToast({
        durationMs: 5000,
        itemId: item.id,
        messageKey: "financial.inbox.discarded",
        undoable: true,
      });
    } catch (error) {
      if (error instanceof InboxItemNotOpen) {
        await invalidateInbox();
      }
      setInboxToast({
        durationMs: 3000,
        messageKey:
          getFinancialErrorMessageKey(error) ?? "common.errors.generic",
      });
    }
  }

  async function onInboxDiscard(item: InboxItemDTO) {
    if (readOnlyScope.readOnly) {
      readOnlyScope.notifyReadOnly();

      return Promise.resolve();
    }

    return discardInboxItem(item);
  }

  // Spec 172 FR 13: the "+N upcoming" line opens the "Next 12 months" modal on its origin.
  function onInboxOpenUpcoming(origin: {
    originId: string;
    source: UpcomingInboxSource;
  }) {
    openModal("inbox_upcoming", {
      originId: origin.originId,
      source: origin.source,
    });
  }

  async function onInboxUndo() {
    const itemId = inboxToast?.itemId;

    if (!itemId) {
      return;
    }
    setInboxToast(undefined);
    try {
      await useCases.restoreFinancialInboxItemUseCase.execute({ id: itemId });
      await invalidateInbox();
      setInboxToast({
        durationMs: 3000,
        messageKey: "financial.inbox.restored",
      });
    } catch (error) {
      // A 409 (already restored elsewhere) means the server state moved: refresh so the list matches it.
      await invalidateInbox();
      setInboxToast({
        durationMs: 3000,
        messageKey:
          getFinancialErrorMessageKey(error) ?? "common.errors.generic",
      });
    }
  }

  return {
    balance: balanceState,
    // An archived family is read-only: the empty state offers no "Add asset" for it.
    canAddInvestmentAsset: !filterOptions.find(
      (option) => option.value === selection,
    )?.archived,
    currency: {
      onChange: (value: string) =>
        screenCurrency.setCurrency(value as CurrencyCode),
      options: screenCurrency.options,
      value: currency,
      visible: screenCurrency.visible,
    },
    filter: {
      onChange: setSelection,
      options: filterOptions,
      value: selection,
    },
    header: new HomeHeaderUIModel(user.data, now, languageTag),
    inbox: inboxState,
    inboxReadOnly: readOnlyScope.readOnly,
    inboxReadOnlyToast: {
      onHide: readOnlyScope.onToastHide,
      visible: readOnlyScope.toastVisible,
    },
    inboxToast,
    // Spec 166 FR 13: items without account or card, outside every balance (hidden with the switch off).
    inboxWithoutDestination: includeInbox
      ? inboxWithoutDestination(inbox.data?.items ?? [])
      : { amountCents: 0, count: 0 },
    investments: investmentsState,
    isRefreshing,
    isSplitLayout: breakpoint === "expanded",
    lowest: lowestState,
    onAddStockItemPress: () => openModal("add_new_stock_item"),
    onAddTransactionPress: () => openModal("add_new_transaction"),
    onCreateAccountPress: () => openModal("add_new_account"),
    onInboxDiscard,
    onInboxOpenUpcoming,
    onInboxRecord,
    onInboxSeeAll: () => push("/financial/inbox"),
    onInboxToastHide: () => setInboxToast(undefined),
    onInboxUndo,
    onInvestmentsAddAssetPress: () => openModal("investment_asset"),
    onInvestmentsIncomePress: () => openModal("investment_month_income"),
    onInvestmentsMaturityPress: (assetId: string) =>
      push(`/investments/asset/${assetId}`),
    // The late group is the first one of the modal, so it opens already in focus (spec 134 FR 6).
    onInvestmentsOverduePress: () => openModal("investment_month_income"),
    onInvestmentsPress: () => push("/investments"),
    onInvestmentsSuggestionsPress: () => push("/investments/suggestions"),
    onInvoicePress,
    onOverviewPress: () => push("/financial/overview"),
    onRefresh,
    // Spec 121 FR 4: the reader opens from the stock card of the Home.
    onScanStockPress: () => openModal("stock_barcode"),
    onShoppingListSeeAllPress: () => push("/stock/lists"),
    onStockSeeAllPress: () =>
      push({ params: { filter: "EXPIRING" }, pathname: "/stock" }),
    onUpcomingItemPress,
    onUpcomingSeeAllPress: () => push("/financial/transaction"),
    routines,
    shoppingList: shoppingListState,
    stock: stockState,
    travel,
    upcoming: upcomingState,
  };
}
