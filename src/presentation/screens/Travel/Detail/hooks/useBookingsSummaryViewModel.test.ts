import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { copyText } from "@infrastructure/clipboard";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { bookingsPageFixture, tripFixture } from "../../mocks/fixtures";
import useBookingsSummaryViewModel from "./useBookingsSummaryViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripBookingsUseCase: { execute: jest.fn(), uniqueName: "bookings" },
  },
}));

const query = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset().withData(bookingsPageFixture());
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

describe("useBookingsSummaryViewModel (spec 151 FR 20)", () => {
  it("SHOULD give the preview AND the totals, writable only when the page says so", () => {
    const { result } = renderHook(() =>
      useBookingsSummaryViewModel(tripFixture(), true),
    );

    expect(result.current.preview).toHaveLength(2);
    expect(result.current.totals?.toBook).toBe(1);
    expect(result.current.canWrite).toBe(true);

    query.reset().withData(bookingsPageFixture({ canWrite: false }));
    expect(
      renderHook(() => useBookingsSummaryViewModel(tripFixture(), true)).result
        .current.canWrite,
    ).toBe(false);
  });

  it("SHOULD open the form, a booking AND the list, AND copy the code", async () => {
    const { result } = renderHook(() =>
      useBookingsSummaryViewModel(tripFixture(), true),
    );
    const booking = bookingsPageFixture().items[0];

    act(() => result.current.onAdd());
    act(() => result.current.onOpen(booking));
    act(() => result.current.onSeeAll());
    await act(async () => result.current.onCopy(booking));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_booking_form",
      {
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_booking", {
      bookingId: "book-1",
      tripId: "trip-1",
    });
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/bookings",
    });
    expect(copyText).toHaveBeenCalledWith("HB-55120");
    expect(result.current.copied).toBe(true);
  });

  it("SHOULD say it failed only without data", () => {
    query.reset().withError();

    expect(
      renderHook(() => useBookingsSummaryViewModel(tripFixture(), true)).result
        .current.errorKey,
    ).toBe("travel.bookings.error");
  });
});
