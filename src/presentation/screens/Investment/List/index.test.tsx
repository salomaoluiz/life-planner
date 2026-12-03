import { fireEvent, screen } from "@testing-library/react-native";

import { hasText } from "@tests";

import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import * as theme from "@presentation/theme";
import {
  makeAsset,
  makeFixedIncome,
  makePosition,
  makeQuote,
  makeUsdAsset,
} from "@screens/Investment/mocks/fixtures";
import investmentTestIds from "@screens/Investment/testIds";

import { entriesOf, setup } from "./mocks/index.mocks";

const ids = investmentTestIds.list;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

it("SHOULD render the summary, the toolbar, the class block, the rows AND the footnote", () => {
  setup();

  expect(screen.getByTestId(ids.screen)).toBeOnTheScreen();
  expect(screen.getByTestId(ids.summary)).toBeOnTheScreen();
  expect(screen.getByTestId(ids.summaryTotal)).toBeOnTheScreen();
  expect(screen.getByTestId(ids.allocationBar)).toBeOnTheScreen();
  expect(screen.getByTestId(ids.blockToggle("BR_STOCK"))).toBeOnTheScreen();
  expect(hasText("ITSA4")).toBe(true);
  expect(hasText("WEGE3")).toBe(true);
  expect(hasText("investment.position.noValue")).toBe(true);
  expect(screen.getByTestId(ids.footnote)).toBeOnTheScreen();
  expect(hasText("investment.list.columns.position")).toBe(true);
  expect(screen.queryByTestId(ids.pending)).toBeNull();
});

it("SHOULD press a row AND the add button", () => {
  const { vm } = setup();

  fireEvent.press(screen.getByTestId(`${ids.row}-asset-1`));
  fireEvent.press(screen.getByTestId(ids.addButton));

  expect(vm.onRowPress).toHaveBeenCalledWith("asset-1");
  expect(vm.onAddPress).toHaveBeenCalledTimes(1);
});

it("SHOULD render the phone rows without the column header on a compact width", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
  setup();

  expect(screen.getByTestId(`${ids.row}-asset-1`)).toBeOnTheScreen();
  expect(hasText("investment.list.columns.position")).toBe(false);
  fireEvent.press(screen.getByTestId(ids.sort));
  expect(screen.getByTestId(ids.sortOption("NAME"))).toBeOnTheScreen();
});

it("SHOULD render skeletons WHEN loading AND hide the summary", () => {
  setup({ entries: [], isLoading: true });

  expect(screen.getByTestId(ids.skeleton)).toBeOnTheScreen();
  expect(screen.queryByTestId(ids.summary)).toBeNull();
});

it("SHOULD render the error state with a retry", () => {
  const { vm } = setup({ entries: [], errorMessage: "boom" });

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(hasText("investment.errors.generic")).toBe(true);
  expect(vm.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD render the empty state with the new asset action", () => {
  const { vm } = setup({ entries: [], hasAny: false, isEmpty: true });

  expect(screen.getByTestId(ids.emptyState)).toBeOnTheScreen();
  fireEvent.press(screen.getAllByText("investment.list.newAsset")[0]);
  expect(vm.onAddPress).toHaveBeenCalledTimes(1);
});

it("SHOULD render the archived empty copy without an action", () => {
  setup({
    entries: [],
    hasAny: false,
    isEmpty: true,
    tab: "ARCHIVED" as never,
  });

  expect(hasText("investment.list.emptyArchivedTitle")).toBe(true);
  expect(screen.queryByText("investment.list.newAsset")).toBeNull();
});

it("SHOULD render no results with a clear action", () => {
  const { vm } = setup({ entries: [], noResults: true, search: "zzz" });

  fireEvent.press(screen.getByText("common.actions.clear", { exact: false }));

  expect(screen.getByTestId(ids.noResults)).toBeOnTheScreen();
  expect(vm.onSearchChange).toHaveBeenCalledWith("");
});

it("SHOULD hide the add button AND show the notice WHEN read-only", () => {
  setup({ readOnly: true });

  expect(screen.queryByTestId(ids.addButton)).toBeNull();
  expect(screen.getByTestId(ids.readOnlyBanner)).toBeOnTheScreen();
});

describe("blocks, filter AND toolbar (spec 140)", () => {
  it("SHOULD toggle a block AND all blocks", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId(ids.blockToggle("BR_STOCK")));
    fireEvent.press(screen.getByTestId(ids.toggleAll));

    expect(vm.onToggleBlock).toHaveBeenCalledWith("BR_STOCK");
    expect(vm.onToggleAll).toHaveBeenCalledTimes(1);
    expect(hasText("investment.list.collapseAll")).toBe(true);
  });

  it("SHOULD offer to expand WHEN everything is collapsed AND hide the rows of a closed block", () => {
    setup({
      allCollapsed: true,
      entries: entriesOf([makeAsset()], { collapsed: ["BR_STOCK" as never] }),
    });

    expect(hasText("investment.list.expandAll")).toBe(true);
    expect(screen.queryByTestId(`${ids.row}-asset-1`)).toBeNull();
  });

  it("SHOULD filter by class from a chip AND clear the filter", () => {
    const { vm } = setup({ classFilter: InvestmentAssetClass.BR_STOCK });

    fireEvent.press(screen.getByTestId(ids.allocationChip("BR_STOCK")));
    fireEvent.press(screen.getByTestId(ids.classFilterClear));

    expect(vm.onClassFilterToggle).toHaveBeenNthCalledWith(1, "BR_STOCK");
    expect(vm.onClassFilterToggle).toHaveBeenNthCalledWith(2, "BR_STOCK");
    expect(
      screen.getAllByText(/investment\.list\.classFilter/).length,
    ).toBeGreaterThan(0);
  });

  it("SHOULD choose the sort from the menu", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId(ids.sort));
    fireEvent.press(screen.getByTestId(ids.sortOption("RESULT")));

    expect(vm.onSortChange).toHaveBeenCalledWith("RESULT");
  });

  it("SHOULD change the tab AND the search", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByText(/investment\.list\.tabs\.archived/));
    fireEvent.changeText(screen.getByTestId(ids.search), "wege");

    expect(vm.onTabChange).toHaveBeenCalledWith("ARCHIVED");
    expect(vm.onSearchChange).toHaveBeenCalledWith("wege");
  });

  it("SHOULD show only the total AND the cost on the archived tab", () => {
    setup({ tab: "ARCHIVED" as never });

    expect(screen.getByTestId(ids.summary)).toBeOnTheScreen();
    expect(screen.queryByTestId(ids.allocationBar)).toBeNull();
    expect(screen.queryByTestId(ids.pending)).toBeNull();
  });

  it("SHOULD show no result pill WHEN no asset has a value", () => {
    setup({
      summary: {
        cost: 1000,
        current: 1000,
        hasValue: false,
        result: 0,
        resultPercent: null,
      },
    });

    expect(screen.getByTestId(ids.summaryTotal)).toBeOnTheScreen();
  });
});

describe("pending strip (spec 140 FR 4)", () => {
  const matured = makeAsset({
    assetClass: "FIXED_INCOME" as never,
    fixedIncome: makeFixedIncome({ maturityPending: true }),
    id: "asset-fi",
    name: "CDB Banco Exemplo 2028",
    ticker: null,
  });

  it("SHOULD show the suggestions line AND open the inbox", () => {
    const { vm } = setup({ suggestionsCount: 130 });

    fireEvent.press(screen.getByTestId(`${ids.pendingSuggestions}-open`));

    expect(screen.getByTestId(ids.pending)).toBeOnTheScreen();
    expect(vm.onSuggestionsPress).toHaveBeenCalledTimes(1);
  });

  it("SHOULD list one row per kind AND confirm a maturity", () => {
    const { vm } = setup({
      entries: entriesOf([matured]),
      pendingAssets: [matured],
      suggestionsCount: 1,
    });

    expect(screen.getByTestId(ids.pendingSuggestions)).toBeOnTheScreen();
    fireEvent.press(
      screen.getByTestId(`${ids.pendingMaturity("asset-fi")}-confirm`),
    );

    expect(vm.onConfirmMaturity).toHaveBeenCalledWith("asset-fi");
  });

  it("SHOULD not offer the confirm action WHEN read-only", () => {
    setup({
      entries: entriesOf([matured]),
      pendingAssets: [matured],
      readOnly: true,
    });

    expect(screen.queryByTestId(ids.pending)).toBeNull();
  });
});

describe("quotes (spec 104)", () => {
  const entries = entriesOf([makeUsdAsset()]);

  it("SHOULD show the quotes line AND the dollar row", () => {
    setup({ entries, hasQuotes: true, quotesTime: "2026-11-04T16:00:00.000Z" });

    expect(screen.getByTestId(`${ids.row}-asset-usd`)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.quotesInfo)).toBeOnTheScreen();
  });

  it("SHOULD refresh the quotes AND show the countdown WHEN limited", () => {
    const { vm } = setup({
      entries,
      hasQuotes: true,
      quotesDisabled: true,
      quotesSecondsLeft: 30,
    });

    fireEvent.press(screen.getByTestId(ids.refreshQuotes));

    expect(screen.getByTestId(ids.refreshCountdown)).toBeOnTheScreen();
    expect(vm.onQuotesRefresh).not.toHaveBeenCalled();
  });

  it("SHOULD call the refresh WHEN available AND warn WHEN the source is down", () => {
    const { vm } = setup({ entries, hasQuotes: true, quotesSourceDown: true });

    fireEvent.press(screen.getByTestId(ids.refreshQuotes));

    expect(vm.onQuotesRefresh).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId(ids.sourceDownBanner)).toBeOnTheScreen();
  });

  it("SHOULD hide the refresh button WHEN no asset has a quote", () => {
    setup({ hasQuotes: false });

    expect(screen.queryByTestId(ids.refreshQuotes)).toBeNull();
  });

  it("SHOULD use the phone row on a small screen", () => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
    setup({ entries, hasQuotes: true });

    expect(screen.getByTestId(`${ids.row}-asset-usd`)).toBeOnTheScreen();
    expect(hasText("investment.list.today")).toBe(false);
  });

  it("SHOULD badge only the quotes that are not the recent one", () => {
    const quoted = makeUsdAsset({
      id: "recent",
      quote: makeQuote({ quotedAt: new Date().toISOString() }),
    });
    const old = makeUsdAsset({
      id: "old",
      quote: makeQuote({ quotedAt: "2026-10-27T13:00:00.000Z" }),
    });
    const unavailable = makeUsdAsset({
      id: "gone",
      quote: makeQuote({ unavailable: true }),
    });
    const manual = makeAsset({
      id: "manual",
      position: makePosition({ currentValueDate: "2026-11-01" }),
      priceSource: "MANUAL" as never,
    });

    setup({ entries: entriesOf([quoted, old, unavailable, manual]) });

    expect(screen.queryByTestId(`${ids.row}-recent-badge`)).toBeNull();
    expect(screen.getByTestId(`${ids.row}-old-badge`)).toBeOnTheScreen();
    expect(screen.getByTestId(`${ids.row}-gone-badge`)).toBeOnTheScreen();
    expect(screen.getByTestId(`${ids.row}-manual-badge`)).toBeOnTheScreen();
  });
});

describe("rows by class (spec 140 FR 13)", () => {
  it("SHOULD show the owner tag only WITH the All filter", () => {
    setup({ ownerFilter: "ALL" });
    expect(hasText("financial.common.personal")).toBe(true);
  });

  it("SHOULD hide the owner tag WHEN an owner is chosen", () => {
    setup({ ownerFilter: "user-1" });
    expect(hasText("financial.common.personal")).toBe(false);
  });

  it.each(["expanded", "compact"] as const)(
    "SHOULD show invested, maturity AND liquidity for a fixed income on a %s width",
    (breakpoint) => {
      jest.spyOn(theme, "useBreakpoint").mockReturnValue(breakpoint);
      const fixed = makeAsset({
        assetClass: "FIXED_INCOME" as never,
        fixedIncome: makeFixedIncome(),
        id: "asset-fi",
        name: "CDB Banco Exemplo 2028",
        ticker: null,
      });

      setup({ entries: entriesOf([fixed]) });

      expect(
        screen.getAllByText(/investment\.fixedIncome\.liquidity\.AT_MATURITY/)
          .length,
      ).toBeGreaterThan(0);
      expect(screen.getByText(/investment\.list\.maturesOn/)).toBeTruthy();
      expect(hasText("investment.list.today")).toBe(false);
    },
  );

  it("SHOULD mark a grace period in the warning tone", () => {
    const fixed = makeAsset({
      assetClass: "FIXED_INCOME" as never,
      fixedIncome: makeFixedIncome({
        liquidity: "GRACE_PERIOD" as never,
        liquidityDate: "2026-12-10",
      }),
      id: "asset-fi",
      ticker: null,
    });

    setup({ entries: entriesOf([fixed]) });

    expect(
      screen.getAllByText(/investment\.fixedIncome\.chipGrace/).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByTestId(`${ids.fixedIncomeChips}-asset-fi`),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the manual value header for an unlisted asset", () => {
    setup({
      entries: entriesOf([
        makeAsset({
          assetClass: "PRIVATE" as never,
          id: "asset-p",
          ticker: null,
        }),
      ]),
    });

    expect(hasText("investment.list.columns.manualValue")).toBe(true);
  });
});
