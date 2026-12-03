import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { useCases } from "@application/useCases";
import { InvestmentAssetStatus } from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { asyncStorage } from "@infrastructure/storage";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { resetInvestmentOwnerFilter } from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import {
  makeAsset,
  makeFixedIncome,
  owners,
} from "@screens/Investment/mocks/fixtures";

import useInvestmentListViewModel, {
  fetchAssets,
} from "./useInvestmentListViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/useQuoteRefresh", () => ({
  __esModule: true,
  default: () => ({
    disabled: false,
    isRefreshing: false,
    onRefresh: jest.fn(),
    secondsLeft: 0,
    sourceDown: false,
  }),
}));
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetsUseCase: { execute: jest.fn(), uniqueName: "assets" },
    getInvestmentIncomeSuggestionsUseCase: {
      execute: jest.fn(),
      uniqueName: "suggestions",
    },
  },
}));

interface Data {
  assets: InvestmentAsset[];
  owners: OwnerDTO[];
}

const activeQuery = new UseQueryFixture<Data>();
const archivedQuery = new UseQueryFixture<Data>();
const suggestionsQuery = new UseQueryFixture<number>();

const spies = {
  getAssets: jest.mocked(useCases.getInvestmentAssetsUseCase.execute),
  isFocused: jest.mocked(useIsFocused),
  push: jest.mocked(router.push),
  useQuery: jest.mocked(useOwnerScopedQuery),
};

beforeEach(() => {
  resetInvestmentOwnerFilter();
  jest.clearAllMocks();
  activeQuery.reset();
  archivedQuery.reset();
  suggestionsQuery.reset();
  spies.isFocused.mockReturnValue(false);
  jest.spyOn(asyncStorage, "getString").mockReturnValue(null);
  jest.spyOn(asyncStorage, "setString").mockImplementation(() => undefined);
  spies.useQuery.mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("income-suggestions")) {
      return suggestionsQuery.build();
    }

    return props.cacheKey.includes(InvestmentAssetStatus.ARCHIVED)
      ? archivedQuery.build()
      : activeQuery.build();
  }) as never);
});

function givenData(
  active: InvestmentAsset[],
  archived: InvestmentAsset[] = [],
) {
  activeQuery.reset().withData({ assets: active, owners });
  archivedQuery.reset().withData({ assets: archived, owners });
}

function setup() {
  return renderHook(() => useInvestmentListViewModel());
}

it("SHOULD fetch the assets of a status through the use case", async () => {
  spies.getAssets.mockResolvedValue([]);

  const data = await fetchAssets(InvestmentAssetStatus.ARCHIVED)(owners);

  expect(spies.getAssets).toHaveBeenCalledWith({ status: "ARCHIVED" });
  expect(data).toEqual({ assets: [], owners });
});

it("SHOULD group the active assets AND count both tabs", () => {
  givenData(
    [makeAsset(), makeAsset({ id: "asset-2", ticker: "WEGE3" })],
    [makeAsset({ id: "old", status: InvestmentAssetStatus.ARCHIVED })],
  );

  const { result } = setup();

  expect(result.current.assetsCount).toBe(2);
  expect(result.current.archivedCount).toBe(1);
  expect(result.current.entries.map((entry) => entry.kind)).toEqual([
    "blockHeader",
    "columnsHeader",
    "row",
    "row",
    "blockFooter",
  ]);
  expect(result.current.hasAny).toBe(true);
});

it("SHOULD switch to the archived tab", () => {
  givenData(
    [makeAsset()],
    [makeAsset({ id: "old", status: InvestmentAssetStatus.ARCHIVED })],
  );
  const { result } = setup();

  act(() => result.current.onTabChange(InvestmentAssetStatus.ARCHIVED));

  expect(result.current.tab).toBe("ARCHIVED");
  expect(
    result.current.entries.filter((entry) => entry.kind === "row"),
  ).toHaveLength(1);
});

it("SHOULD filter by owner AND search, reporting no results", () => {
  givenData([
    makeAsset(),
    makeAsset({
      id: "fam",
      owner: OwnerType.FAMILY,
      ownerId: "fam-1",
      ticker: "WEGE3",
    }),
  ]);
  const { result } = setup();

  act(() => result.current.onOwnerFilterChange("fam-1"));
  expect(result.current.entries.filter((e) => e.kind === "row")).toHaveLength(
    1,
  );

  act(() => result.current.onSearchChange("zzz"));
  expect(result.current.noResults).toBe(true);
  expect(result.current.search).toBe("zzz");
});

it("SHOULD expose the empty, loading and error states", () => {
  givenData([]);
  expect(setup().result.current.isEmpty).toBe(true);

  activeQuery.reset().withIsFetching(true);
  expect(setup().result.current.isLoading).toBe(true);

  activeQuery.reset().withError();
  expect(setup().result.current.errorMessage).toBeDefined();

  activeQuery
    .reset()
    .withData({ assets: [makeAsset()], owners })
    .withIsFetching(true);
  expect(setup().result.current.isRefreshing).toBe(true);
});

it("SHOULD open the asset modal AND the detail route", () => {
  givenData([makeAsset()]);
  const { result } = setup();

  result.current.onAddPress();
  result.current.onRowPress("asset-1");

  expect(modalNavigation.openModal).toHaveBeenCalledWith("investment_asset");
  expect(spies.push).toHaveBeenCalledWith("/investments/asset/asset-1");
});

it("SHOULD refetch both lists WHEN focused AND on refresh", async () => {
  givenData([]);
  spies.isFocused.mockReturnValue(true);
  const { result } = setup();

  expect(activeQuery.value.refetch).toHaveBeenCalled();
  expect(archivedQuery.value.refetch).toHaveBeenCalled();

  await result.current.onRefresh();
  await result.current.onRetry();
  expect(activeQuery.value.refetch).toHaveBeenCalledTimes(3);
});

it("SHOULD block the add action on an archived family with the read-only toast", () => {
  const archivedOwners = [
    ...owners,
    new OwnerDTO({
      archived: true,
      id: "old",
      name: "Old",
      type: OwnerType.FAMILY,
    }),
  ];
  activeQuery.reset().withData({ assets: [], owners: archivedOwners });
  archivedQuery.reset().withData({ assets: [], owners: archivedOwners });
  const { result } = setup();

  act(() => result.current.onOwnerFilterChange("old"));
  act(() => result.current.onAddPress());

  expect(result.current.readOnly).toBe(true);
  expect(result.current.toastVisible).toBe(true);
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => result.current.onToastHide());
  expect(result.current.toastVisible).toBe(false);
});

describe("fixed income (spec 105)", () => {
  const pending = makeAsset({
    assetClass: "FIXED_INCOME" as never,
    fixedIncome: makeFixedIncome({ maturityPending: true }),
    id: "asset-fi",
    ticker: null,
  });

  it("SHOULD expose the matured titles first, only on the active tab", () => {
    givenData([makeAsset(), pending]);

    const { result } = setup();

    expect(result.current.pendingAssets.map((asset) => asset.id)).toEqual([
      "asset-fi",
    ]);

    act(() => result.current.onTabChange(InvestmentAssetStatus.ARCHIVED));

    expect(result.current.pendingAssets).toEqual([]);
  });

  it("SHOULD open the redeem modal as a total redemption on the maturity date", () => {
    givenData([pending]);

    const { result } = setup();

    act(() => result.current.onConfirmMaturity("asset-fi"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_fixed_income_redeem",
      { assetId: "asset-fi", date: "2028-01-15", kind: "TOTAL" },
    );
  });

  it("SHOULD expose no pending title WHEN none matured", () => {
    givenData([
      makeAsset({
        assetClass: "FIXED_INCOME" as never,
        fixedIncome: makeFixedIncome(),
        id: "asset-fi",
      }),
    ]);

    expect(setup().result.current.pendingAssets).toEqual([]);
  });
});

it("SHOULD count the announced incomes AND open the inbox (spec 107)", async () => {
  givenData([]);
  suggestionsQuery.withData(3);
  jest
    .mocked(useCases.getInvestmentIncomeSuggestionsUseCase.execute)
    .mockResolvedValue([{}, {}] as never);
  const { result } = setup();

  expect(result.current.suggestionsCount).toBe(3);
  result.current.onSuggestionsPress();

  expect(spies.push).toHaveBeenCalledWith("/investments/suggestions");

  const count = spies.useQuery.mock.calls
    .map(
      ([props]) =>
        props as {
          cacheKey: string[];
          fetch: (o: OwnerDTO[]) => Promise<unknown>;
        },
    )
    .find((props) => props.cacheKey.includes("income-suggestions"));

  expect(await count?.fetch(owners)).toBe(2);
});

it("SHOULD show no suggestions before they arrive (spec 107)", () => {
  givenData([]);

  expect(setup().result.current.suggestionsCount).toBe(0);
});

it("SHOULD add the pending event suggestions of the assets to the inbox count (spec 108 FR 32)", () => {
  givenData([
    makeAsset({ id: "a", pendingEventSuggestions: 2 }),
    makeAsset({ id: "b", pendingEventSuggestions: 1 }),
  ]);
  suggestionsQuery.withData(3);

  expect(setup().result.current.suggestionsCount).toBe(6);
});

describe("blocks, sort AND class filter (spec 140)", () => {
  const reit = makeAsset({
    assetClass: "BR_REIT" as never,
    id: "reit",
    ticker: "HGLG11",
  });

  it("SHOULD summarize the tab ignoring the search", () => {
    givenData([makeAsset(), reit]);
    const { result } = setup();

    act(() => result.current.onSearchChange("hglg"));

    expect(result.current.summary.current).toBe(
      2 * (makeAsset().position.currentValue ?? 0),
    );
    expect(result.current.totals.map((total) => total.assetClass)).toEqual([
      "BR_STOCK",
      "BR_REIT",
    ]);
    expect(
      result.current.entries.filter((entry) => entry.kind === "blockHeader"),
    ).toHaveLength(1);
  });

  it("SHOULD toggle a block AND remember it per user", () => {
    givenData([makeAsset(), reit]);
    const { result } = setup();

    act(() => result.current.onToggleBlock("BR_REIT" as never));

    expect(
      result.current.entries.filter((entry) => entry.kind === "row"),
    ).toHaveLength(1);
    expect(asyncStorage.setString).toHaveBeenCalledWith(
      "@investment_list_ui_user-1",
      JSON.stringify({ collapsed: ["BR_REIT"], sort: "VALUE" }),
    );

    act(() => result.current.onToggleBlock("BR_REIT" as never));
    expect(result.current.allCollapsed).toBe(false);
  });

  it("SHOULD collapse everything, then open everything", () => {
    givenData([makeAsset(), reit]);
    const { result } = setup();

    act(() => result.current.onToggleAll());
    expect(result.current.allCollapsed).toBe(true);
    expect(result.current.entries.map((entry) => entry.kind)).toEqual([
      "blockHeader",
      "blockHeader",
    ]);

    act(() => result.current.onToggleAll());
    expect(result.current.allCollapsed).toBe(false);
  });

  it("SHOULD restore the remembered state AND ignore a corrupt one", () => {
    givenData([makeAsset(), reit]);
    jest
      .spyOn(asyncStorage, "getString")
      .mockReturnValue(
        JSON.stringify({ collapsed: ["BR_REIT", "x"], sort: "NAME" }),
      );

    const restored = setup().result.current;

    expect(restored.sort).toBe("NAME");
    expect(
      restored.entries.filter((entry) => entry.kind === "row"),
    ).toHaveLength(1);

    jest.spyOn(asyncStorage, "getString").mockReturnValue("{oops");
    expect(setup().result.current.sort).toBe("VALUE");

    jest
      .spyOn(asyncStorage, "getString")
      .mockReturnValue(JSON.stringify({ collapsed: "no", sort: "bad" }));
    expect(setup().result.current.sort).toBe("VALUE");
  });

  it("SHOULD change the sort", () => {
    givenData([makeAsset()]);
    const { result } = setup();

    act(() => result.current.onSortChange("RESULT"));

    expect(result.current.sort).toBe("RESULT");
  });

  it("SHOULD filter by class, clear it by tapping again AND drop it WHEN the class has no assets", () => {
    givenData([makeAsset(), reit]);
    const { result } = setup();

    act(() => result.current.onClassFilterToggle("BR_REIT" as never));
    expect(result.current.classFilter).toBe("BR_REIT");
    expect(
      result.current.entries.filter((entry) => entry.kind === "blockHeader"),
    ).toHaveLength(1);
    expect(result.current.summary.current).toBe(
      2 * (makeAsset().position.currentValue ?? 0),
    );

    act(() => result.current.onTabChange(InvestmentAssetStatus.ARCHIVED));
    expect(result.current.classFilter).toBeNull();

    act(() => result.current.onTabChange(InvestmentAssetStatus.ACTIVE));
    expect(result.current.classFilter).toBeNull();

    act(() => result.current.onClassFilterToggle("BR_REIT" as never));
    act(() => result.current.onClassFilterToggle("BR_REIT" as never));
    expect(result.current.classFilter).toBeNull();
  });
});
