import { router } from "expo-router";

import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { splitFixture, tripFixture } from "../../../mocks/fixtures";
import useTripSplitSectionViewModel from "./useTripSplitSectionViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getTripSplitUseCase: { execute: jest.fn() } },
}));

const split = new UseQueryFixture<unknown>();

function setup(canWrite = true, readOnly = false) {
  jest.mocked(useQuery).mockReturnValue(split.build() as never);

  return renderHook(() =>
    useTripSplitSectionViewModel(tripFixture({ readOnly }), canWrite),
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  split.reset().withData(splitFixture());
});

describe("useTripSplitSectionViewModel (spec 159 FR 22)", () => {
  it("SHOULD give one card per group with the names of its people", () => {
    const { result } = setup();

    expect(result.current.mode).toBe("on");
    expect(result.current.cards.map((card) => card.people)).toEqual([
      ["Ana"],
      ["João"],
    ]);
    expect(result.current.guestNames).toEqual(["João"]);
    expect(result.current.counts?.undecided).toBe(2);
    expect(result.current.ruleKey).toBe("equalAll");
    expect(result.current.allZero).toBe(false);
  });

  it("SHOULD hide the section WHEN the split is not available AND offer the prompt WHEN it is off", () => {
    split.withData(splitFixture({ available: false }));
    expect(setup().result.current.mode).toBe("hidden");

    split.withData(splitFixture({ enabled: false }));
    expect(setup().result.current.mode).toBe("off");
  });

  it("SHOULD not write WHEN the trip is read only", () => {
    expect(setup(true, true).result.current.canWrite).toBe(false);
    expect(setup(false).result.current.canWrite).toBe(false);
    expect(setup().result.current.canWrite).toBe(true);
  });

  it("SHOULD open the split screen AND the two modals", () => {
    const { result } = setup();

    result.current.onOpen();
    result.current.onAddGuestExpense();
    result.current.onSetup();

    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/split",
    });
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_guest",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_split_setup",
      {
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD show a loading state before the first read AND the none rule", () => {
    split.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);

    split.reset().withData(splitFixture({ defaultRule: "NONE" }));
    expect(setup().result.current.ruleKey).toBe("none");
  });
});

describe("useTripSplitSectionViewModel settlements (spec 160)", () => {
  it("SHOULD expose the settlement summary AND the groups", () => {
    split.withData(
      splitFixture({
        settlement: {
          allSettled: false,
          count: 1,
          last: null,
          leftToSettle: 5,
          paid: 0,
          received: 5,
          suggestion: [],
        },
      }),
    );

    const { result } = setup();

    expect(result.current.settlement?.count).toBe(1);
    expect(result.current.groups).toHaveLength(2);
  });

  it("SHOULD open the payment modal, with or without a suggestion, AND the settlements tab", () => {
    const { result } = setup();

    result.current.onRecord();
    result.current.onRecord({
      amount: 44000,
      from: "TRAVELER:tr-2",
      to: "HOUSEHOLD",
    });
    result.current.onOpenSettlements();

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_settlement",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_settlement",
      {
        amount: "44000",
        from: "TRAVELER:tr-2",
        to: "HOUSEHOLD",
        tripId: "trip-1",
      },
    );
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1", tab: "settlements" },
      pathname: "/travel/trip/[id]/split",
    });
  });
});
