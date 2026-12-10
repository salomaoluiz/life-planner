import { useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { saveIcsFile } from "@infrastructure/fileSave";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  bookingDetailFixture,
  bookingFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import useBookingViewModel from "./useBookingViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));
jest.mock("@infrastructure/fileSave", () => ({ saveIcsFile: jest.fn() }));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Travel/hooks/useBookingAttachments", () => ({
  __esModule: true,
  default: () => ({ attachments: [] }),
}));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteTripBookingUseCase: { execute: jest.fn(), uniqueName: "remove" },
    downloadBookingCalendarUseCase: {
      execute: jest.fn(),
      uniqueName: "downloadCalendar",
    },
    getTripBookingUseCase: { execute: jest.fn(), uniqueName: "booking" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    unlinkBookingRowUseCase: { execute: jest.fn(), uniqueName: "unlink" },
    updateTripBookingUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const detail = new UseQueryFixture<unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const unlink = new UseMutationFixture<unknown, unknown>();
const downloadCalendar = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : detail.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ downloadCalendar, remove, unlink, update })[
        props.cacheKey[0] as "remove"
      ].build()) as never);

  return renderHook(() => useBookingViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture({ currency: "EUR" }));
  detail.reset().withData(bookingDetailFixture());
  update.reset();
  remove.reset();
  unlink.reset();
  downloadCalendar.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ bookingId: "book-1", tripId: "trip-1" });
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("useBookingViewModel (spec 151 FR 22)", () => {
  it("SHOULD give the booking, its payments AND the destination", () => {
    const { result } = setup();

    expect(result.current.booking?.id).toBe("book-1");
    expect(result.current.payments).toHaveLength(1);
    expect(result.current.canWrite).toBe(true);
  });

  it("SHOULD copy the code AND open the maps, the link AND the phone", async () => {
    detail.reset().withData(
      bookingDetailFixture({
        item: bookingFixture({
          address: "Rua X",
          phone: "+351 1",
          url: "https://example.com",
        }),
      }),
    );

    const { result } = setup();

    await act(async () => result.current.onCopy());
    act(() => result.current.onOpenMaps());
    act(() => result.current.onOpenLink());
    act(() => result.current.onCall());

    expect(copyText).toHaveBeenCalledWith("HB-55120");
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining("google.com/maps/search"),
    );
    expect(Linking.openURL).toHaveBeenCalledWith("https://example.com");
    expect(Linking.openURL).toHaveBeenCalledWith("tel:+351 1");
  });

  it("SHOULD cancel AND reactivate through the update", () => {
    const { result } = setup();

    act(() => result.current.onToggleCancel());
    expect(update.value.mutate).toHaveBeenCalledWith({
      id: "book-1",
      status: BookingStatus.CANCELLED,
    });

    detail.reset().withData(
      bookingDetailFixture({
        item: bookingFixture({ status: BookingStatus.CANCELLED }),
      }),
    );
    const again = setup();

    act(() => again.result.current.onToggleCancel());
    expect(update.value.mutate).toHaveBeenLastCalledWith({
      id: "book-1",
      status: BookingStatus.CONFIRMED,
    });
  });

  it("SHOULD confirm the delete AND the unlink before calling the API", () => {
    const { result } = setup();

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmingDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("book-1");

    act(() => result.current.onUnlinkRequest(result.current.payments[0]));
    act(() => result.current.onUnlinkConfirm());
    expect(unlink.value.mutate).toHaveBeenCalledWith({
      groupId: "tx-1",
      groupType: "SINGLE",
      id: "book-1",
    });
  });

  it("SHOULD record a payment with the trip, the booking AND the amount left", () => {
    const { result } = setup();

    act(() => result.current.onRecordPayment());

    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "add_new_transaction",
      {
        bookingTitle: "Hotel Alfama Lisboa",
        bookingValue: "114000",
        tripBookingId: "book-1",
        tripCurrency: "EUR",
        tripId: "trip-1",
        tripName: "Portugal trip",
      },
    );
  });

  it("SHOULD open the edit, the link list AND the return flight prefilled", () => {
    const { result } = setup();

    act(() => result.current.onEdit());
    act(() => result.current.onLinkExisting());
    act(() => result.current.onReturn());

    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "travel_booking_form",
      {
        bookingId: "book-1",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "travel_booking_link",
      {
        bookingId: "book-1",
        tripId: "trip-1",
      },
    );
    expect(modalNavigation.replaceModal).toHaveBeenLastCalledWith(
      "travel_booking_form",
      expect.objectContaining({ startDate: "2027-04-26", tripId: "trip-1" }),
    );
  });

  it("SHOULD refresh the travel reads after a write AND close after a delete", () => {
    update.reset().withStatus("success");
    remove.reset().withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD be read only for an archived family AND say it failed without data", () => {
    detail.reset().withData(bookingDetailFixture({ canWrite: false }));
    expect(setup().result.current.canWrite).toBe(false);

    detail.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.bookings.error");
  });
});

describe("useBookingViewModel calendar (spec 153 FR 19)", () => {
  it("SHOULD offer the calendar for a booking with events AND download it in the app language", () => {
    const { result } = setup();

    expect(result.current.canCalendar).toBe(true);

    act(() => result.current.onCalendar());

    expect(downloadCalendar.value.mutate).toHaveBeenCalledWith({
      id: "book-1",
      locale: "en-US",
    });
  });

  it.each([
    bookingFixture({ kind: BookingKind.INSURANCE }),
    bookingFixture({ status: BookingStatus.CANCELLED }),
  ])(
    "SHOULD hide the calendar for an insurance or a cancelled booking (%#)",
    (item) => {
      detail.reset().withData(bookingDetailFixture({ item }));

      expect(setup().result.current.canCalendar).toBe(false);
    },
  );

  it("SHOULD save the file WHEN the download succeeds", () => {
    downloadCalendar.withStatus("success").withData({
      filename: "hotel.ics",
      text: "BEGIN:VCALENDAR",
    });

    setup();

    expect(saveIcsFile).toHaveBeenCalledWith({
      name: "hotel.ics",
      text: "BEGIN:VCALENDAR",
    });
  });
});
