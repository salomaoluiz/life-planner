import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { copyText } from "@infrastructure/clipboard";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { bookingsPageFixture, tripFixture } from "../../mocks/fixtures";
import useBookingsViewModel from "./useBookingsViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripBookingsUseCase: { execute: jest.fn(), uniqueName: "bookings" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const bookings = new UseQueryFixture<unknown>();
const calendar = new UseQueryFixture<unknown>();

function setup() {
  jest.mocked(useQuery).mockImplementation((({
    cacheKey,
  }: {
    cacheKey: string[];
  }) => {
    if (cacheKey[1] === "trip") return trip.build();
    if (cacheKey[1] === "calendar") return calendar.build();

    return bookings.build();
  }) as never);

  return renderHook(() => useBookingsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  bookings.reset().withData(bookingsPageFixture());
  calendar.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
});

describe("useBookingsViewModel (spec 151)", () => {
  it("SHOULD put the TO_BOOK bookings first AND group the rest by date", () => {
    const { result } = setup();

    expect(result.current.toBook.map((item) => item.id)).toEqual(["book-2"]);
    expect(result.current.groups.map((group) => group.date)).toEqual([
      "2027-04-13",
    ]);
    expect(result.current.offset).toBe(1);
    expect(result.current.showToBook).toBe(true);
    expect(result.current.hasBookings).toBe(true);
    expect(result.current.canWrite).toBe(true);
  });

  it("SHOULD keep the filters in the URL AND list the filtered bookings without the block", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "trip-1", kind: "FLIGHT", status: "TO_BOOK" });

    const { result } = setup();

    expect(result.current.kind).toBe(BookingKind.FLIGHT);
    expect(result.current.status).toBe(BookingStatus.TO_BOOK);
    expect(result.current.toBook).toEqual([]);
    expect(result.current.filtered).toBe(true);

    act(() => result.current.onKind(BookingKind.LODGING));
    act(() => result.current.onStatus(undefined));

    expect(router.setParams).toHaveBeenNthCalledWith(1, {
      kind: "LODGING",
      status: "TO_BOOK",
    });
    expect(router.setParams).toHaveBeenNthCalledWith(2, {
      kind: "FLIGHT",
      status: "",
    });
  });

  it("SHOULD ignore an unknown filter in the URL", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "trip-1", kind: "BOAT" });

    expect(setup().result.current.kind).toBeUndefined();
  });

  it("SHOULD open the form, a booking AND copy the code with the toast", async () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onOpen(bookingsPageFixture().items[0]));
    await act(async () =>
      result.current.onCopy(bookingsPageFixture().items[0]),
    );

    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      1,
      "travel_booking_form",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      2,
      "travel_booking",
      { bookingId: "book-1", tripId: "trip-1" },
    );
    expect(copyText).toHaveBeenCalledWith("HB-55120");
    expect(result.current.copied).toBe(true);
    act(() => result.current.onCopied());
    expect(result.current.copied).toBe(false);
  });

  it("SHOULD be read only for an archived family, go back AND retry", () => {
    trip.reset().withData(tripFixture({ readOnly: true }));
    bookings.reset().withError();

    const { result } = setup();

    expect(result.current.canWrite).toBe(false);
    expect(result.current.errorKey).toBe("travel.bookings.error");
    act(() => result.current.onBack());
    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });
  });
});

describe("useBookingsViewModel calendar (spec 153 FR 18)", () => {
  it("SHOULD say when a calendar read the link AND open the dialog", () => {
    calendar.withData({
      eventCount: 2,
      feed: { lastFetchedAt: new Date(Date.now() - 5 * 60_000).toISOString() },
      subscribeTargets: { google: false },
    });

    const { result } = setup();

    expect(result.current.calendarReadAgo).toBeDefined();

    act(() => result.current.onCalendar());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_calendar", {
      tripId: "trip-1",
    });
  });

  it("SHOULD say nothing WHEN there is no link or no read", () => {
    calendar.withData({
      eventCount: 0,
      feed: null,
      subscribeTargets: { google: false },
    });

    expect(setup().result.current.calendarReadAgo).toBeUndefined();
  });

  it("SHOULD open the booking of a notice once (spec 157 FR 22)", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ bookingId: "book-1", id: "trip-1" });

    const { rerender } = setup();

    rerender({});

    expect(modalNavigation.openModal).toHaveBeenCalledTimes(1);
    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_booking", {
      bookingId: "book-1",
      tripId: "trip-1",
    });
  });
});
