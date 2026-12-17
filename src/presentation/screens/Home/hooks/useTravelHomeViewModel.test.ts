import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  afterCard,
  beforeCard,
  duringCard,
  homeFixture,
} from "../models/mocks/travelHome.fixture";
import {
  getLastTravelPlacement,
  resetTravelPlacement,
} from "./homeTravelPlacementStore";
import useTravelHomeViewModel from "./useTravelHomeViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@screens/Travel/hooks/invalidateTravel", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    dismissTripFromHomeUseCase: { execute: jest.fn(), uniqueName: "dismiss" },
    getHomeTripsUseCase: { execute: jest.fn(), uniqueName: "home" },
    updateTripUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const params = {
  enabled: true,
  languageTag: "en-US",
  ownerIds: ["u1"],
  ownersKey: "u1",
  today: "2027-04-14",
};
const spies = {
  dismissMutate: jest.fn(),
  refetch: jest.fn(),
  updateMutate: jest.fn(),
};
let queryResult: { data?: unknown; error?: unknown };
let updateStatus = "idle";
let dismissStatus = "idle";

beforeEach(() => {
  jest.clearAllMocks();
  resetTravelPlacement();
  queryResult = {};
  updateStatus = "idle";
  dismissStatus = "idle";
  jest.mocked(useQuery).mockImplementation(((options: {
    fetch: () => Promise<unknown>;
  }) => {
    void options.fetch();

    return { ...queryResult, refetch: spies.refetch };
  }) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((options: { cacheKey: string[] }) =>
      options.cacheKey[0] === "dismiss"
        ? { mutate: spies.dismissMutate, status: dismissStatus }
        : { mutate: spies.updateMutate, status: updateStatus }) as never);
});

function setup() {
  return renderHook(() => useTravelHomeViewModel(params));
}

describe("useTravelHomeViewModel (spec 154)", () => {
  it("SHOULD ask the use case for the owners and today", () => {
    setup();

    expect(useCases.getHomeTripsUseCase.execute).toHaveBeenCalledWith({
      ownerIds: ["u1"],
      today: "2027-04-14",
    });
    expect(useQuery).toHaveBeenCalledWith(
      expect.objectContaining({ cacheKey: ["travel", "home", "u1"] }),
    );
  });

  it("SHOULD load, then expose the model AND remember the placement", () => {
    expect(setup().result.current.isLoading).toBe(true);
    expect(setup().result.current.data).toBeUndefined();

    queryResult = { data: homeFixture([duringCard(), beforeCard()]) };
    const { result } = setup();

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data?.cards).toHaveLength(2);
    expect(result.current.placement).toBe("TOP");
    expect(getLastTravelPlacement()).toBe("TOP");
  });

  it("SHOULD hide the section on an error WITHOUT data AND keep the data on a background error", () => {
    queryResult = { error: new Error("x") };

    expect(setup().result.current).toMatchObject({
      data: undefined,
      isError: true,
      isLoading: false,
    });

    queryResult = { data: homeFixture([beforeCard()]), error: new Error("x") };

    expect(setup().result.current.isError).toBe(false);
    expect(setup().result.current.data?.cards).toHaveLength(1);
  });

  it("SHOULD leave no data WHEN the server sends no card", () => {
    queryResult = { data: homeFixture([], { placement: null }) };

    expect(setup().result.current.data).toBeUndefined();
  });

  it("SHOULD start and complete a trip through the update use case", () => {
    const { result } = setup();

    result.current.onStart("trip-1");
    result.current.onComplete("trip-1");

    expect(spies.updateMutate).toHaveBeenNthCalledWith(1, {
      id: "trip-1",
      status: TripStatus.IN_PROGRESS,
      today: "2027-04-14",
    });
    // Spec 163 FR 2: completing opens the closing screen instead of patching the status.
    expect(spies.updateMutate).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1/closing");
  });

  it("SHOULD refresh the travel queries after a trip write or a dismissal", () => {
    updateStatus = "success";
    setup();
    updateStatus = "idle";
    dismissStatus = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalledTimes(2);
  });

  it("SHOULD hide a dismissed card at once, call the use case AND bring it back WHEN it fails", () => {
    queryResult = { data: homeFixture([afterCard()]) };
    const { rerender, result } = setup();

    act(() => result.current.onDismiss("trip-1"));

    expect(spies.dismissMutate).toHaveBeenCalledWith({ id: "trip-1" });
    expect(result.current.data).toBeUndefined();

    dismissStatus = "error";
    rerender({});

    expect(result.current.data?.cards.length).toBeGreaterThan(0);
  });

  it("SHOULD open the add expense form with the trip locked AND its currency", () => {
    queryResult = { data: homeFixture([duringCard()]) };
    const { result } = setup();

    result.current.onAddExpense("trip-1");
    result.current.onAddExpense("unknown");

    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      1,
      "add_new_transaction",
      { tripCurrency: "EUR", tripId: "trip-1", tripName: "Portugal" },
    );
    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      2,
      "add_new_transaction",
      { tripId: "unknown", tripName: "" },
    );
  });

  it("SHOULD route the lines, the trip, the report, the estimated rows and see all", () => {
    const { result } = setup();

    result.current.onOpen("t1");
    result.current.onReport("t1");
    result.current.onSeeAll();
    result.current.onLine("t1", "BOOKINGS");
    result.current.onLine("t1", "BUDGET");
    result.current.onLine("t1", "ITINERARY");
    result.current.onLine("t1", "PLACES");
    result.current.onLine("t1", "CHECKLIST");
    result.current.onEstimated("t1");
    result.current.onSettlement("t1");

    expect(jest.mocked(router.push).mock.calls.map((call) => call[0])).toEqual([
      "/travel/trip/t1",
      { params: { id: "t1" }, pathname: "/travel/trip/[id]/report" },
      "/travel",
      { params: { id: "t1" }, pathname: "/travel/trip/[id]/bookings" },
      { params: { id: "t1" }, pathname: "/travel/trip/[id]" },
      { params: { id: "t1" }, pathname: "/travel/trip/[id]/itinerary" },
      { params: { id: "t1" }, pathname: "/travel/trip/[id]/places" },
      {
        params: { id: "t1", template: "open" },
        pathname: "/travel/trip/[id]/checklist",
      },
      "/travel/trip/t1",
      "/travel/trip/t1/split?tab=settlements",
    ]);
  });

  it("SHOULD copy a booking code AND show then hide the toast", async () => {
    const { result } = setup();

    await act(async () => result.current.onCopyCode("ABC123"));

    expect(copyText).toHaveBeenCalledWith("ABC123");
    expect(result.current.copied).toBe(true);

    act(() => result.current.onCopied());

    expect(result.current.copied).toBe(false);
  });

  it("SHOULD refetch the cards", async () => {
    const { result } = setup();

    await result.current.refetch();

    expect(spies.refetch).toHaveBeenCalled();
  });
});
