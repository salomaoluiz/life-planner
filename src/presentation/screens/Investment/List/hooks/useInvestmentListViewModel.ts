import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import {
  ASSET_CLASS_ORDER,
  InvestmentAssetClass,
  InvestmentAssetStatus,
} from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { asyncStorage } from "@infrastructure/storage";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import { buildOwnerFilterChoices } from "@screens/Financial/models/ownerOptions";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useQuoteRefresh from "@screens/Investment/hooks/useQuoteRefresh";
import {
  buildEntries,
  classTotals,
  filterAssets,
  ListSort,
  summarizePortfolio,
} from "@screens/Investment/models/assetList";
import {
  hasQuotedAssets,
  latestQuoteTime,
} from "@screens/Investment/models/quoteInfo";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type InvestmentListVM = ReturnType<typeof useInvestmentListViewModel>;

interface AssetsData {
  assets: InvestmentAsset[];
  owners: OwnerDTO[];
}

// Spec 140 FR 9: what is remembered per user on the device (open blocks and sort); the filter and the search are not.
interface ListUiState {
  collapsed: InvestmentAssetClass[];
  sort: ListSort;
}

function fetchAssets(status: InvestmentAssetStatus) {
  return async (owners: OwnerDTO[]): Promise<AssetsData> => ({
    assets: await useCases.getInvestmentAssetsUseCase.execute({ status }),
    owners,
  });
}

const DEFAULT_UI: ListUiState = { collapsed: [], sort: "VALUE" };
const SORTS: ListSort[] = ["VALUE", "RESULT", "NAME"];

function readUiState(userId: string): ListUiState {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(uiStorageKey(userId)) ?? "",
    ) as Partial<ListUiState>;

    return {
      collapsed: Array.isArray(parsed.collapsed)
        ? parsed.collapsed.filter((item) => ASSET_CLASS_ORDER.includes(item))
        : [],
      sort: SORTS.includes(parsed.sort as ListSort)
        ? (parsed.sort as ListSort)
        : "VALUE",
    };
  } catch {
    return DEFAULT_UI;
  }
}

function uiStorageKey(userId: string) {
  return `@investment_list_ui_${userId}`;
}

export { fetchAssets };
export default useInvestmentListViewModel;

function useInvestmentListViewModel() {
  const isFocused = useIsFocused();
  const [tab, setTab] = useState(InvestmentAssetStatus.ACTIVE);
  const [ownerFilter, setOwnerFilter] = useInvestmentOwnerFilter();
  const [search, setSearch] = useState("");
  const [classFilterState, setClassFilterState] =
    useState<InvestmentAssetClass | null>(null);
  // Null until the owner changes something: the remembered state is read (not copied into state) once the user is known.
  const [changedUi, setChangedUi] = useState<ListUiState | null>(null);
  const { openModal } = useModalNavigation();
  const quoteRefresh = useQuoteRefresh();

  const active = useOwnerScopedQuery<AssetsData>({
    cacheKey: investmentKeys.assets(InvestmentAssetStatus.ACTIVE),
    fetch: fetchAssets(InvestmentAssetStatus.ACTIVE),
  });
  const archived = useOwnerScopedQuery<AssetsData>({
    cacheKey: investmentKeys.assets(InvestmentAssetStatus.ARCHIVED),
    fetch: fetchAssets(InvestmentAssetStatus.ARCHIVED),
  });

  useEffect(() => {
    if (isFocused) {
      active.refetch();
      archived.refetch();
    }
  }, [isFocused]);

  // Spec 107: the number of announced incomes waiting for a decision (stored, no provider call).
  const suggestions = useOwnerScopedQuery({
    cacheKey: [...investmentKeys.all(), "income-suggestions", "count"],
    fetch: async () =>
      (await useCases.getInvestmentIncomeSuggestionsUseCase.execute({})).length,
  });
  const owners = active.data?.owners ?? archived.data?.owners ?? [];
  const userId = owners.find((owner) => owner.type === OwnerType.USER)?.id;

  const storedUi = useMemo(
    () => (userId ? readUiState(userId) : DEFAULT_UI),
    [userId],
  );
  const ui = changedUi ?? storedUi;

  // The summary and the class totals ignore the search; the blocks show the searched rows.
  const baseByTab = useMemo(
    () => ({
      [InvestmentAssetStatus.ACTIVE]: filterAssets(
        active.data?.assets ?? [],
        owners,
        ownerFilter,
        "",
      ),
      [InvestmentAssetStatus.ARCHIVED]: filterAssets(
        archived.data?.assets ?? [],
        owners,
        ownerFilter,
        "",
      ),
    }),
    [active.data, archived.data, ownerFilter],
  );
  const rowsByTab = useMemo(
    () => ({
      [InvestmentAssetStatus.ACTIVE]: filterAssets(
        active.data?.assets ?? [],
        owners,
        ownerFilter,
        search,
      ),
      [InvestmentAssetStatus.ARCHIVED]: filterAssets(
        archived.data?.assets ?? [],
        owners,
        ownerFilter,
        search,
      ),
    }),
    [active.data, archived.data, ownerFilter, search],
  );
  const summary = useMemo(
    () => summarizePortfolio(baseByTab[tab]),
    [baseByTab, tab],
  );
  const totals = useMemo(() => classTotals(baseByTab[tab]), [baseByTab, tab]);
  // Spec 140 FR 16: the filter stays only while its class still has assets.
  const classFilter = totals.some(
    (total) => total.assetClass === classFilterState,
  )
    ? classFilterState
    : null;
  const entries = useMemo(
    () =>
      buildEntries(rowsByTab[tab], {
        classFilter,
        collapsed: ui.collapsed,
        sort: ui.sort,
        totals,
      }),
    [rowsByTab, tab, classFilter, ui, totals],
  );
  const current = tab === InvestmentAssetStatus.ACTIVE ? active : archived;
  const hasAny = (current.data?.assets.length ?? 0) > 0;
  const scope = useReadOnlyScope(current.data?.owners, ownerFilter);

  useEffect(() => {
    if (current.data && classFilterState && !classFilter) {
      setClassFilterState(null);
    }
  }, [current.data, classFilterState, classFilter]);

  function updateUi(next: ListUiState) {
    setChangedUi(next);
    if (userId) {
      asyncStorage.setString(uiStorageKey(userId), JSON.stringify(next));
    }
  }

  const activeAssets = rowsByTab[InvestmentAssetStatus.ACTIVE].map(
    (row) => row.asset,
  );

  // Spec 105 FR 25: matured titles with principal left come first, with their own card.
  const pendingAssets = activeAssets.filter(
    (asset) => asset.fixedIncome?.maturityPending,
  );

  async function refetch() {
    await Promise.all([active.refetch(), archived.refetch()]);
  }

  const allCollapsed =
    totals.length > 0 &&
    totals.every((total) => ui.collapsed.includes(total.assetClass));

  return {
    allCollapsed,
    archivedCount: rowsByTab[InvestmentAssetStatus.ARCHIVED].length,
    assetsCount: rowsByTab[InvestmentAssetStatus.ACTIVE].length,
    classFilter,
    entries,
    errorMessage: current.error?.message,
    hasAny,
    hasQuotes:
      tab === InvestmentAssetStatus.ACTIVE && hasQuotedAssets(activeAssets),
    isEmpty: !!current.data && !hasAny,
    isLoading: current.isFetching && !current.data,
    isRefreshing: current.isFetching && !!current.data,
    noResults: hasAny && entries.length === 0 && totals.length > 0,
    onAddPress: scope.guard(() => openModal("investment_asset")),
    onClassFilterToggle: (assetClass: InvestmentAssetClass) =>
      setClassFilterState(classFilter === assetClass ? null : assetClass),
    onConfirmMaturity: scope.guard((id: string) =>
      openModal("investment_fixed_income_redeem", {
        assetId: id,
        date: pendingAssets.find((asset) => asset.id === id)?.fixedIncome
          ?.maturityDate,
        kind: "TOTAL",
      }),
    ),
    onOwnerFilterChange: setOwnerFilter,
    onQuotesRefresh: quoteRefresh.onRefresh,
    onRefresh: refetch,
    onRetry: refetch,
    onRowPress: (id: string) => router.push(`/investments/asset/${id}`),
    onSearchChange: setSearch,
    onSortChange: (sort: ListSort) => updateUi({ ...ui, sort }),
    onSuggestionsPress: () => router.push("/investments/suggestions"),
    onTabChange: (value: string) => setTab(value as InvestmentAssetStatus),
    onToastHide: scope.onToastHide,
    onToggleAll: () =>
      updateUi({
        ...ui,
        collapsed: allCollapsed ? [] : totals.map((total) => total.assetClass),
      }),
    onToggleBlock: (assetClass: InvestmentAssetClass) =>
      updateUi({
        ...ui,
        collapsed: ui.collapsed.includes(assetClass)
          ? ui.collapsed.filter((item) => item !== assetClass)
          : [...ui.collapsed, assetClass],
      }),
    ownerChoices: buildOwnerFilterChoices(owners),
    ownerFilter,
    pendingAssets: tab === InvestmentAssetStatus.ACTIVE ? pendingAssets : [],
    quotesDisabled: quoteRefresh.disabled,
    quotesRefreshing: quoteRefresh.isRefreshing,
    quotesSecondsLeft: quoteRefresh.secondsLeft,
    quotesSourceDown: quoteRefresh.sourceDown,
    quotesTime: latestQuoteTime(activeAssets),
    readOnly: scope.readOnly,
    search,
    sort: ui.sort,
    // Incomes (their own request) plus the events the asset list already counts (spec 108 FR 32).
    suggestionsCount:
      (suggestions.data ?? 0) +
      (active.data?.assets ?? []).reduce(
        (sum, asset) => sum + asset.pendingEventSuggestions,
        0,
      ),
    summary,
    tab,
    toastVisible: scope.toastVisible,
    totals,
  };
}
