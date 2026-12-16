import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";

import { dayFixture, tripFixture } from "../../mocks/fixtures";
import useTripDayViewModel from "./useTripDayViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripBudgetUseCase: { execute: jest.fn() },
    getTripDayUseCase: { execute: jest.fn() },
  },
}));

const inProgress = tripFixture({ status: TripStatus.IN_PROGRESS });

function setup(
  day: unknown,
  trip = inProgress,
  budget: unknown = { budget: { lines: [] } },
) {
  jest.mocked(useQuery).mockImplementation((({
    cacheKey,
  }: {
    cacheKey: string[];
  }) => ({
    data: cacheKey.includes("day") ? day : budget,
    error: undefined,
    isFetching: false,
    refetch: jest.fn(),
  })) as never);

  return renderHook(() => useTripDayViewModel(trip, true));
}

beforeEach(() => jest.clearAllMocks());

describe("useTripDayViewModel (spec 147)", () => {
  it("SHOULD read the day only WHILE the trip is in progress", async () => {
    setup(dayFixture());

    const { enabled, fetch } = jest.mocked(useQuery).mock.calls[0][0];

    await fetch();

    expect(enabled).toBe(true);
    expect(useCases.getTripDayUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: "trip-1" }),
    );

    setup(undefined, tripFixture({ status: TripStatus.PLANNING }));

    expect(jest.mocked(useQuery).mock.calls[2][0].enabled).toBe(false);
  });

  it("SHOULD give the bars, the percent, the tone AND the rows of today", () => {
    const { result } = setup(dayFixture());

    expect(result.current.day?.dayNumber).toBe(3);
    expect(result.current.bars).toHaveLength(15);
    expect(result.current.percent).toBe(49);
    expect(result.current.tone).toBe("accent");
    expect(result.current.rows[0]).toMatchObject({
      categoryIcon: undefined,
      title: expect.any(String),
    });
    expect(result.current.isHidden).toBe(false);
  });

  it("SHOULD hide the section WHEN the trip is not in progress OR the day is unavailable", () => {
    expect(
      setup(undefined, tripFixture({ status: TripStatus.PLANNING })).result
        .current.isHidden,
    ).toBe(true);
    expect(
      setup({ available: false, reason: "AFTER_END" }).result.current.isHidden,
    ).toBe(true);
  });

  it("SHOULD name the categories outside the daily AND tell whether a budget exists", () => {
    const { result } = setup(
      dayFixture({
        outsideDaily: { categoryIds: ["cat-food"], spentToday: 100 },
        state: "NO_DAILY",
      }),
    );

    expect(result.current.outsideNames).toEqual(["Food"]);
    expect(result.current.hasBudget).toBe(true);
  });

  it("SHOULD open the cash count of a wallet in the currency modal (spec 162)", () => {
    const { result } = setup(dayFixture());

    result.current.onCountCash("wallet-1");

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_currency",
      expect.objectContaining({
        accountId: "wallet-1",
        id: "trip-1",
        mode: "count",
      }),
    );
  });

  it("SHOULD not let a read only trip add or edit", () => {
    const { result } = setup(dayFixture({ readOnly: true }));

    expect(result.current.canAdd).toBe(false);
    expect(result.current.canEditBudget).toBe(false);
  });

  it("SHOULD open the expense form with the trip locked AND the budget dialog", () => {
    const { result } = setup(dayFixture());

    result.current.onAdd();
    result.current.onEditBudget();

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      expect.objectContaining({ tripId: "trip-1" }),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_budget",
      expect.objectContaining({ id: "trip-1" }),
    );
  });
});
