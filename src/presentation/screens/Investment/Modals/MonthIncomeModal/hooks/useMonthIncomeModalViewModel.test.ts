import { router } from "expo-router";

import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { useCases } from "@application/useCases";
import { InvestmentsHomeSummary } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import { resetHomeOwnerFilter } from "@screens/Home/hooks/homeOwnerFilterStore";
import { makeIncome } from "@screens/Investment/mocks/fixtures";

import useMonthIncomeModalViewModel from "./useMonthIncomeModalViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentIncomesUseCase: { execute: jest.fn(), uniqueName: "incomes" },
    getInvestmentsSummaryUseCase: {
      execute: jest.fn(),
      uniqueName: "summary",
    },
  },
}));

const owners = new UseQueryFixture<OwnerDTO[]>();
const incomes = new UseQueryFixture();
const summary = new UseQueryFixture<InvestmentsHomeSummary>();
const person = new OwnerDTO({
  archived: false,
  id: "user-1",
  name: "Me",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  archived: false,
  id: "family-1",
  name: "Family",
  type: OwnerType.FAMILY,
});
const execute = jest.mocked(useCases.getInvestmentIncomesUseCase.execute);

function page(
  ids: string[],
  nextCursor: null | string = null,
  assetId = "asset-1",
) {
  return {
    items: ids.map((id) => makeIncome({ assetId, id })),
    lookups: [
      {
        assetClass: "BR_REIT" as never,
        id: assetId,
        name: "Fund",
        ticker: "HGLG11",
      },
    ],
    nextCursor,
  };
}
function setup() {
  return renderHook(() => useMonthIncomeModalViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers().setSystemTime(new Date(2026, 11, 10, 12));
  resetHomeOwnerFilter();
  owners.reset().withData([person, family]);
  incomes.reset();
  summary.reset();
  jest.mocked(useOwners).mockReturnValue(owners.build() as never);
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      (props.cacheKey.includes("month-income")
        ? incomes
        : summary
      ).build()) as never);
});

afterEach(() => {
  jest.useRealTimers();
});

it("SHOULD key the list by the month and the owners AND share the home summary key", () => {
  setup();

  const keys = jest
    .mocked(useQuery)
    .mock.calls.map(([props]) => (props as { cacheKey: string[] }).cacheKey);

  expect(keys[0]).toEqual(
    expect.arrayContaining(["month-income", "2026-12-01", "user-1,family-1"]),
  );
  expect(keys[1]).toEqual(expect.arrayContaining(["user-1,family-1"]));
});

it("SHOULD read every page of the month of every owner AND never repeat an income", async () => {
  execute
    .mockResolvedValueOnce(page(["a", "b"], "cursor-1"))
    .mockResolvedValueOnce(page(["c"]))
    .mockResolvedValueOnce(page(["c", "d"], null, "asset-2"));
  setup();

  const { fetch } = jest.mocked(useQuery).mock.calls[0][0] as unknown as {
    fetch: () => Promise<{
      assets: { id: string }[];
      items: { id: string }[];
    }>;
  };
  const result = await fetch();

  expect(execute).toHaveBeenNthCalledWith(1, {
    cursor: undefined,
    from: "2026-12-01",
    limit: 100,
    ownerId: "user-1",
    to: "2026-12-31",
  });
  expect(execute).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({
      cursor: "cursor-1",
      ownerId: "user-1",
    }),
  );
  expect(execute).toHaveBeenNthCalledWith(
    3,
    expect.objectContaining({
      cursor: undefined,
      ownerId: "family-1",
    }),
  );
  expect(result.items.map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
  expect(result.assets.map((asset) => asset.id)).toEqual([
    "asset-1",
    "asset-2",
  ]);
});

it("SHOULD be loading until the list arrives, failed with nothing to show, AND ready with the grouped model", () => {
  expect(setup().result.current).toMatchObject({
    isError: false,
    isLoading: true,
    model: undefined,
  });

  incomes.reset().withError();
  expect(setup().result.current).toMatchObject({
    isError: true,
    isLoading: false,
  });

  incomes.reset().withData({ assets: [], items: [makeIncome()] });
  const { result } = setup();

  expect(result.current.isLoading).toBe(false);
  expect(result.current.model?.received).toHaveLength(1);
});

it("SHOULD take the header totals from the home summary AND stay without them until it arrives", () => {
  expect(setup().result.current.totals).toBeUndefined();

  summary.withData({
    income: {
      count: 2,
      month: "2026-12",
      overdueCount: 1,
      pendingSuggestions: 0,
      plannedCents: 98400,
      plannedCount: 7,
      totalCents: 32150,
    },
  } as InvestmentsHomeSummary);

  expect(setup().result.current.totals).toEqual({
    plannedCents: 98400,
    progress: 32150 / 130550,
    receivedCents: 32150,
    totalCents: 130550,
  });
});

it("SHOULD replace itself by the receive modal or the income modal (coming back here) AND open the investments list", () => {
  const { result } = setup();

  result.current.onConfirm("income-1");
  result.current.onRowPress("asset-1", "income-1");
  result.current.onOpenInvestments();

  expect(modalNavigation.replaceModal).toHaveBeenNthCalledWith(
    1,
    "investment_income_receive",
    { from: "month_income", id: "income-1" },
  );
  expect(modalNavigation.replaceModal).toHaveBeenNthCalledWith(
    2,
    "investment_income",
    { assetId: "asset-1", from: "month_income", id: "income-1" },
  );
  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(router.push).toHaveBeenCalledWith("/investments");
});

it("SHOULD refetch the list on retry", () => {
  const { result } = setup();

  result.current.onRetry();

  expect(incomes.value.refetch).toHaveBeenCalledTimes(1);
});
