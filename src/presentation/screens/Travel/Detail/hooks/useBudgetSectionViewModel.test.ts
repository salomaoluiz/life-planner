import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { budgetResultFixture, tripFixture } from "../../mocks/fixtures";
import useBudgetSectionViewModel from "./useBudgetSectionViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripBudgetUseCase: { execute: jest.fn(), uniqueName: "budget" },
  },
}));

const query = new UseQueryFixture<unknown>();

function setup(canWrite = true, trip = tripFixture()) {
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);

  return renderHook(() => useBudgetSectionViewModel(trip, canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
});

describe("useBudgetSectionViewModel (spec 146)", () => {
  it("SHOULD turn the lines into rows with their state, hint, bar shares AND an Others row last", () => {
    query.withData(budgetResultFixture());

    const { result } = setup();

    expect(result.current.rows.map((row) => row.id)).toEqual([
      "line-1",
      "line-2",
      "OTHER",
    ]);
    expect(result.current.rows[0]).toMatchObject({
      hintNames: ["Rentals"],
      name: "Hotels",
      status: { key: "travel.budget.used", percent: 81 },
      tone: "accent",
    });
    expect(result.current.rows[1]).toMatchObject({
      status: { amountCents: 30000, key: "travel.budget.over" },
      tone: "error",
    });
    expect(result.current.rows[2]).toMatchObject({
      amount: null,
      isOther: true,
      spent: 29000,
    });
    expect(result.current.percentUsed).toBe(92);
  });

  it("SHOULD hide Others when it has no amount and nothing in it", () => {
    const result = budgetResultFixture();

    if (result.budget) {
      result.budget.other = { ...result.budget.other, spent: 0 };
    }
    query.withData(result);

    expect(setup().result.current.rows.map((row) => row.id)).toEqual([
      "line-1",
      "line-2",
    ]);
  });

  it("SHOULD be empty without a budget AND hidden for a read only trip without one", () => {
    query.withData(budgetResultFixture({ budget: null }));

    expect(setup().result.current.isEmpty).toBe(true);
    expect(setup().result.current.canEdit).toBe(true);
    expect(setup(false).result.current.canEdit).toBe(false);

    query.withData(budgetResultFixture({ budget: null, readOnly: true }));

    expect(setup().result.current).toMatchObject({
      canEdit: false,
      hidden: true,
    });
  });

  it("SHOULD report the loading and the failure of the read", () => {
    query.value.isFetching = true;

    expect(setup().result.current.isLoading).toBe(true);

    query.reset().withError();

    expect(setup().result.current.errorKey).toBe("travel.budget.error");
  });

  it("SHOULD open the budget modal for the trip", () => {
    query.withData(budgetResultFixture());
    setup().result.current.onEdit();

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_budget", {
      id: "trip-1",
      ownerId: expect.any(String),
    });
  });
});
