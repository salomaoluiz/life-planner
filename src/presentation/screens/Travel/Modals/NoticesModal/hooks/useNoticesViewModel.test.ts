import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ConnectivityError } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import useNoticesViewModel from "./useNoticesViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripNoticesUseCase: { execute: jest.fn(), uniqueName: "notices" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    setTripNoticesMutedUseCase: { execute: jest.fn(), uniqueName: "mute" },
  },
}));

const notices = new UseQueryFixture<unknown>();
const trip = new UseQueryFixture<unknown>();
const mute = new UseMutationFixture<unknown, unknown>();
const data = {
  muted: false,
  timeZone: "America/Sao_Paulo",
  types: {
    TRAVEL_BOOKING: true,
    TRAVEL_BUDGET: false,
    TRAVEL_DAY_EXPENSES: true,
    TRAVEL_PREPARATION: true,
    TRAVEL_STATUS: true,
  },
  upcoming: [
    {
      bookingId: "b1",
      fireAtLocal: "2027-02-09T20:10",
      offsetKey: "FLIGHT_24H",
    },
  ],
};

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("notices")
        ? notices.build()
        : trip.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => mute.build()) as never);

  return renderHook(() => useNoticesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  notices.reset().withData(data);
  trip.reset().withData({
    endDate: "2027-02-20",
    name: "Portugal",
    startDate: "2027-02-10",
  });
  mute.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "t1" });
});

describe("useNoticesViewModel (spec 157 FR 21)", () => {
  it("SHOULD read the notices, the types and the next reminders of the trip", () => {
    const { result } = setup();

    expect(result.current.isReceiving).toBe(true);
    expect(result.current.timeZone).toBe("America/Sao_Paulo");
    expect(
      result.current.types.find((item) => item.type === "TRAVEL_BUDGET")
        ?.enabled,
    ).toBe(false);
    expect(result.current.upcoming).toHaveLength(1);
    expect(result.current.range).not.toBe("");
  });

  it("SHOULD show the switch off WHEN the trip is muted", () => {
    notices.reset().withData({ ...data, muted: true });

    expect(setup().result.current.isReceiving).toBe(false);
  });

  it("SHOULD mute for the requester at once AND refresh the travel data when saved", () => {
    const { rerender, result } = setup();

    act(() => result.current.onReceive(false));

    expect(mute.value.mutate).toHaveBeenCalledWith({ id: "t1", muted: true });
    expect(result.current.isReceiving).toBe(false);

    mute.value.status = "success";
    rerender({});

    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD give the switch back WHEN saving fails", () => {
    const { rerender, result } = setup();

    act(() => result.current.onReceive(false));
    mute.value.status = "error";
    mute.value.error = new Error("x") as never;
    rerender({});

    expect(result.current.isReceiving).toBe(true);
    expect(result.current.failed).toBe(true);
  });

  it("SHOULD report a load failure and an offline one", () => {
    notices.reset().withError(new ConnectivityError());
    const { result } = setup();

    expect(result.current.loadFailed).toBe(true);
    expect(result.current.isOffline).toBe(true);
  });

  it("SHOULD close, and open the notification settings after closing", () => {
    const { result } = setup();

    act(() => result.current.onClose());
    act(() => result.current.onSettings());

    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(2);
    expect(router.push).toHaveBeenCalledWith("/notification-settings");
  });
});
