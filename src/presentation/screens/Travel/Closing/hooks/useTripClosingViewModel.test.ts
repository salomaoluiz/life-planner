import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { tripFixture } from "../../mocks/fixtures";
import useTripClosingViewModel from "./useTripClosingViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: new Proxy(
    {},
    {
      get: (_target, name) => ({
        execute: jest.fn(),
        uniqueName: String(name),
      }),
    },
  ),
}));

const closing = new UseQueryFixture<unknown>();
const trip = new UseQueryFixture<unknown>();
const mutations: Record<string, UseMutationFixture<unknown, unknown>> = {};

function mutationOf(name: string) {
  mutations[name] ??= new UseMutationFixture<unknown, unknown>();

  return mutations[name];
}
function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });

  return renderHook(() => useTripClosingViewModel());
}
function view(overrides = {}) {
  return {
    estimated: { count: 0, groups: [], others: [], othersCount: 0 },
    leftovers: [],
    pendingTotal: 2,
    readOnly: false,
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mutations).forEach((name) => delete mutations[name]);
  closing.reset().withData(view());
  trip
    .reset()
    .withData(
      tripFixture({ endDate: "2027-04-20", status: TripStatus.IN_PROGRESS }),
    );
  jest
    .mocked(useQuery)
    .mockImplementation(
      ((props: { cacheKey: string[] }) =>
        (props.cacheKey.includes("closing")
          ? closing.build()
          : trip.build()) as never) as never,
    );
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      mutationOf(props.cacheKey[0]).build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);
});

describe("useTripClosingViewModel (spec 163)", () => {
  it("SHOULD ask first when something is pending AND complete on the confirmation", () => {
    const { result } = setup();

    expect(result.current.canComplete).toBe(true);

    act(() => result.current.onComplete());

    expect(result.current.confirming).toBe(true);

    act(() => result.current.onCompleteConfirm());

    expect(mutationOf("updateTripUseCase").value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "trip-1", status: TripStatus.DONE }),
    );
    expect(result.current.confirming).toBe(false);
  });

  it("SHOULD complete at once with nothing pending AND hide the button for a DONE or read only trip", () => {
    closing.reset().withData(view({ pendingTotal: 0 }));

    const { result } = setup();

    act(() => result.current.onComplete());

    expect(mutationOf("updateTripUseCase").value.mutate).toHaveBeenCalled();

    trip.reset().withData(tripFixture({ status: TripStatus.DONE }));

    expect(setup().result.current.canComplete).toBe(false);

    trip.reset().withData(tripFixture({ readOnly: true }));

    expect(setup().result.current.canComplete).toBe(false);
  });

  it("SHOULD open the existing screens and modals from every shortcut", () => {
    const { result } = setup();

    act(() => {
      result.current.onCheck("CARD:c:2027-03");
      result.current.onExchangeBack("w1");
      result.current.onSeeBookings();
      result.current.onSeeSettle();
      result.current.onMarkPaid();
      result.current.onReport();
      result.current.onBack();
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_invoice_check",
      {
        id: "trip-1",
        key: "CARD:c:2027-03",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_currency",
      expect.objectContaining({ accountId: "w1", mode: "exchange" }),
    );
    expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1/bookings");
    expect(router.push).toHaveBeenCalledWith(
      "/travel/trip/trip-1/split?tab=settlements",
    );
    expect(router.replace).toHaveBeenCalled();
  });

  it("SHOULD keep and bring back a leftover AND refetch the trip after a write", () => {
    mutationOf("setLeftoverKeptUseCase").withStatus("success");

    const { result } = setup();

    act(() => result.current.onKeep("w1", true));

    expect(
      mutationOf("setLeftoverKeptUseCase").value.mutate,
    ).toHaveBeenCalledWith(
      expect.objectContaining({ accountId: "w1", id: "trip-1", kept: true }),
    );
    expect(invalidateTravel).toHaveBeenCalled();
  });
});
