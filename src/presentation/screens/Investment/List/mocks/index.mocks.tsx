import { render } from "@tests";

import { InvestmentAssetStatus } from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { makeAsset, owners } from "@screens/Investment/mocks/fixtures";
import {
  buildEntries,
  classTotals,
  filterAssets,
  ListEntriesOptions,
  summarizePortfolio,
} from "@screens/Investment/models/assetList";

import InvestmentList from "../";
import { InvestmentListVM, useInvestmentListViewModel } from "../hooks";

jest.mock("../hooks");
jest.mock("@screens/Investment/hooks/useReviewsSummary", () => ({
  __esModule: true,
  default: () => ({ dueIds: new Set<string>(), summary: undefined }),
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@shopify/flash-list", () => {
  const { View: MockView } = jest.requireActual("react-native");
  return {
    FlashList: ({
      data,
      ListEmptyComponent,
      ListFooterComponent,
      ListHeaderComponent,
      renderItem,
      ...props
    }: {
      data?: unknown[];
      ListEmptyComponent?: React.ReactNode;
      ListFooterComponent?: React.ReactNode;
      ListHeaderComponent?: React.ReactNode;
      renderItem: (info: { item: unknown }) => React.ReactNode;
    }) => (
      <MockView testID="flashList" {...props}>
        {ListHeaderComponent}
        {data?.length === 0 && ListEmptyComponent}
        {data?.map((item, index) => (
          <MockView key={index}>{renderItem({ item })}</MockView>
        ))}
        {ListFooterComponent}
      </MockView>
    ),
  };
});

const assets = [
  makeAsset(),
  makeAsset({
    id: "asset-2",
    position: {
      ...makeAsset().position,
      currentUnitPrice: null,
      currentValue: null,
      currentValueDate: null,
      openResult: null,
      openResultPercent: null,
    },
    ticker: "WEGE3",
  }),
];

// The list entries (and the totals they need) of some assets, as the view model builds them.
function entriesOf(
  list: InvestmentAsset[],
  options: Partial<ListEntriesOptions> = {},
) {
  const rows = filterAssets(list, owners, "ALL", "");

  return buildEntries(rows, {
    classFilter: null,
    collapsed: [],
    sort: "VALUE",
    totals: classTotals(rows),
    ...options,
  });
}

const defaultViewModel: InvestmentListVM = {
  allCollapsed: false,
  archivedCount: 0,
  assetsCount: 2,
  classFilter: null,
  entries: entriesOf(assets),
  errorMessage: undefined,
  hasAny: true,
  hasQuotes: false,
  isEmpty: false,
  isLoading: false,
  isRefreshing: false,
  noResults: false,
  onAddPress: jest.fn(),
  onClassFilterToggle: jest.fn(),
  onConfirmMaturity: jest.fn(),
  onOwnerFilterChange: jest.fn(),
  onQuotesRefresh: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onRowPress: jest.fn(),
  onSearchChange: jest.fn(),
  onSortChange: jest.fn(),
  onSuggestionsPress: jest.fn(),
  onTabChange: jest.fn(),
  onToastHide: jest.fn(),
  onToggleAll: jest.fn(),
  onToggleBlock: jest.fn(),
  ownerChoices: [{ labelKey: "financial.common.all", value: "ALL" }],
  ownerFilter: "ALL",
  pendingAssets: [],
  quotesDisabled: false,
  quotesRefreshing: false,
  quotesSecondsLeft: 0,
  quotesSourceDown: false,
  quotesTime: null,
  readOnly: false,
  search: "",
  sort: "VALUE",
  suggestionsCount: 0,
  summary: summarizePortfolio(filterAssets(assets, owners, "ALL", "")),
  tab: InvestmentAssetStatus.ACTIVE,
  toastVisible: false,
  totals: classTotals(filterAssets(assets, owners, "ALL", "")),
};

function setup(overrides: Partial<InvestmentListVM> = {}) {
  const vm = { ...defaultViewModel, ...overrides };
  jest.mocked(useInvestmentListViewModel).mockReturnValue(vm);

  return { vm, ...render(<InvestmentList />) };
}

export { defaultViewModel, entriesOf, setup };
