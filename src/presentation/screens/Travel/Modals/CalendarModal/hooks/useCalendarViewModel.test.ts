import { useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ConnectivityError } from "@domain/entities/errors";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { saveIcsFile } from "@infrastructure/fileSave";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import useCalendarViewModel from "./useCalendarViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@infrastructure/fileSave", () => ({ saveIcsFile: jest.fn() }));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createTripCalendarFeedUseCase: { execute: jest.fn(), uniqueName: "create" },
    deleteTripCalendarFeedUseCase: { execute: jest.fn(), uniqueName: "remove" },
    downloadTripCalendarUseCase: { execute: jest.fn(), uniqueName: "download" },
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripBookingsUseCase: { execute: jest.fn(), uniqueName: "bookings" },
    getTripCalendarFeedUseCase: { execute: jest.fn(), uniqueName: "state" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    rotateTripCalendarFeedUseCase: { execute: jest.fn(), uniqueName: "rotate" },
    updateTripCalendarFeedUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const feed = {
  createdAt: "2026-12-02T10:00:00Z",
  id: "f1",
  includeItinerary: true,
  includeTrip: false,
  lastFetchedAt: "2026-12-07T14:10:00Z",
  locale: "pt-BR",
  path: "/api/v1/travel/calendar/f1.sig.ics",
  rotatedAt: null,
};
const state = new UseQueryFixture<unknown>();
const trip = new UseQueryFixture<unknown>();
const bookings = new UseQueryFixture<unknown>();
const itinerary = new UseQueryFixture<unknown>();
const mutations = {
  create: new UseMutationFixture<unknown, unknown>(),
  download: new UseMutationFixture<unknown, unknown>(),
  remove: new UseMutationFixture<unknown, unknown>(),
  rotate: new UseMutationFixture<unknown, unknown>(),
  update: new UseMutationFixture<unknown, unknown>(),
};

function setup() {
  const queries = { bookings, itinerary, state, trip };

  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    const key = props.cacheKey.join("/");

    if (key.includes("calendar")) return state.build();
    if (key.includes("itinerary")) return itinerary.build();
    if (key.includes("bookings")) return bookings.build();

    return queries.trip.build();
  }) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      mutations[props.cacheKey[0] as "create"].build()) as never);

  return renderHook(() => useCalendarViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.com/api";
  state.reset().withData({
    eventCount: 4,
    feed,
    subscribeTargets: { google: true },
  });
  trip.reset().withData({
    endDate: "2027-04-22",
    name: "Lisbon",
    startDate: "2027-04-14",
    status: "PLANNING",
  });
  bookings.reset();
  itinerary.reset();
  Object.values(mutations).forEach((mutation) => mutation.reset());
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "t1" });
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("useCalendarViewModel (spec 153 FR 20)", () => {
  it("SHOULD build the URLs from the API base AND the feed path", () => {
    const { result } = setup();

    expect(result.current.urls?.https).toBe(
      "https://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    );
    expect(result.current.includeTrip).toBe(false);
    expect(result.current.googleEnabled).toBe(true);
    expect(result.current.count).toBe(4);
    expect(result.current.lastReadAgo).toBeDefined();
  });

  it("SHOULD count the events from the app data WHEN everything is loaded", () => {
    bookings.withData({
      items: [{ end: undefined, kind: "ACTIVITY", status: "CONFIRMED" }],
      totals: { count: 1 },
    });
    itinerary.withData({ days: [] });

    const { result } = setup();

    expect(result.current.count).toBe(1);
    expect(result.current.bookingCount).toBe(1);
  });

  it("SHOULD create the link with the options AND the app language", () => {
    state.reset().withData({
      eventCount: 0,
      feed: null,
      subscribeTargets: { google: false },
    });

    const { result } = setup();

    act(() => result.current.onCreate());

    expect(mutations.create.value.mutate).toHaveBeenCalledWith({
      includeItinerary: true,
      includeTrip: true,
      locale: "en-US",
      tripId: "t1",
    });
    expect(result.current.urls).toBeUndefined();
  });

  it("SHOULD save an option at once WHEN there is a link, and only shape the download WHEN there is none", () => {
    const { result } = setup();

    act(() => result.current.onItinerary(false));

    expect(mutations.update.value.mutate).toHaveBeenCalledWith({
      includeItinerary: false,
      tripId: "t1",
    });
    expect(result.current.includeItinerary).toBe(false);

    state.reset().withData({
      eventCount: 0,
      feed: null,
      subscribeTargets: { google: false },
    });
    mutations.update.reset();
    const without = setup();

    act(() => without.result.current.onTrip(false));

    expect(mutations.update.value.mutate).not.toHaveBeenCalled();
    expect(without.result.current.includeTrip).toBe(false);
  });

  it("SHOULD open webcal AND Google, and remember when no app handles the link", async () => {
    jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error("no app"));

    const { result } = setup();

    await act(async () => result.current.onSubscribe());
    expect(result.current.noHandler).toBe(true);

    await act(async () => result.current.onGoogle());

    expect(Linking.openURL).toHaveBeenCalledWith(
      "webcal://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    );
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining("calendar.google.com"),
    );
  });

  it("SHOULD copy the https URL AND clear the toast", async () => {
    const { result } = setup();

    await act(async () => result.current.onCopy());

    expect(copyText).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    );
    expect(result.current.copied).toBe(true);

    act(() => result.current.onCopied());

    expect(result.current.copied).toBe(false);
  });

  it("SHOULD ask before regenerating or stopping, then act", () => {
    const { result } = setup();

    act(() => result.current.onRotateRequest());
    expect(result.current.confirming).toBe("rotate");
    act(() => result.current.onConfirmRotate());
    expect(mutations.rotate.value.mutate).toHaveBeenCalledWith("t1");

    act(() => result.current.onStopRequest());
    expect(result.current.confirming).toBe("stop");
    act(() => result.current.onConfirmCancel());
    expect(result.current.confirming).toBeUndefined();
    act(() => result.current.onStopRequest());
    act(() => result.current.onConfirmStop());
    expect(mutations.remove.value.mutate).toHaveBeenCalledWith("t1");
  });

  it("SHOULD say the link was regenerated AND refresh the trip data after each write", () => {
    mutations.rotate.withStatus("success");
    mutations.create.withStatus("success");

    const { result } = setup();

    expect(result.current.rotated).toBe(true);
    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD download the file with the options AND hand it to the file save", () => {
    mutations.download.withStatus("success").withData({
      filename: "lisbon.ics",
      text: "BEGIN:VCALENDAR",
    });

    const { result } = setup();

    act(() => result.current.onDownload());

    expect(mutations.download.value.mutate).toHaveBeenCalledWith({
      includeItinerary: true,
      includeTrip: false,
      locale: "en-US",
      tripId: "t1",
    });
    expect(saveIcsFile).toHaveBeenCalledWith({
      name: "lisbon.ics",
      text: "BEGIN:VCALENDAR",
    });
  });

  it("SHOULD report loading, a load failure AND the offline case", () => {
    state.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);

    state.reset().withError(new ConnectivityError() as never);
    const failed = setup();

    expect(failed.result.current.loadFailed).toBe(true);
    expect(failed.result.current.isOffline).toBe(true);
    act(() => failed.result.current.onRetry());
    expect(state.value.refetch).toHaveBeenCalled();
  });

  it("SHOULD close through the modal navigation", () => {
    const { result } = setup();

    act(() => result.current.onClose());

    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});
