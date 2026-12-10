import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { pickFiles } from "@infrastructure/files";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { takePendingAttachments } from "@screens/Travel/models/pendingAttachments";

import {
  bookingDetailFixture,
  bookingFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import useBookingFormViewModel from "./useBookingFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@infrastructure/files", () => ({ pickFiles: jest.fn() }));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createTripBookingUseCase: { execute: jest.fn(), uniqueName: "create" },
    deleteTripBookingUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getTripBookingUseCase: { execute: jest.fn(), uniqueName: "booking" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    updateTripBookingUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const booking = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : booking.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ create, remove, update })[
        props.cacheKey[0] as "create"
      ].build()) as never);

  return renderHook(() => useBookingFormViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture({ currency: "EUR" }));
  booking.reset().withData(bookingDetailFixture());
  create.reset();
  update.reset();
  remove.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "trip-1" });
});

describe("useBookingFormViewModel (spec 151 section 8)", () => {
  it("SHOULD start a new lodging on the first day of the trip with the trip currency choice", () => {
    const { result } = setup();

    expect(result.current.isEditing).toBe(false);
    expect(result.current.kind).toBe(BookingKind.LODGING);
    expect(result.current.startDate).toBe("2027-04-12");
    expect(result.current.currencyOptions).toEqual(["BRL", "EUR"]);
    expect(result.current.fields.endRequired).toBe(true);
  });

  it("SHOULD refuse to save an incomplete form AND show the errors", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(create.value.mutate).not.toHaveBeenCalled();
    expect(result.current.titleMissing).toBe(true);
    expect(result.current.datesError).toBe(true);
  });

  it("SHOULD suggest the title of a flight AND save it with the typed fields", () => {
    const { result } = setup();

    act(() => result.current.onKindChange(BookingKind.FLIGHT));
    act(() => result.current.onFromChange("GRU"));
    act(() => result.current.onToChange("LIS"));
    act(() => result.current.onFlightNumberChange("TP 88"));
    act(() => result.current.onStartTimeChange("0810"));
    act(() => result.current.onAmountChange(150000));
    act(() => result.current.onSave());

    expect(result.current.title).toBe("GRU → LIS · TP 88");
    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        flightNumber: "TP 88",
        from: "GRU",
        kind: BookingKind.FLIGHT,
        start: { date: "2027-04-12", time: "08:10" },
        title: "GRU → LIS · TP 88",
        to: "LIS",
        total: { amount: 150000, currency: "BRL" },
        travelers: { all: true },
        tripId: "trip-1",
      }),
    );
  });

  it("SHOULD say what lands in the itinerary AND when nothing does", () => {
    const { result } = setup();

    act(() => result.current.onEndDateChange(new Date(2027, 3, 15, 12)));
    expect(result.current.hint).toMatchObject({ kind: "events" });

    act(() => result.current.onKindChange(BookingKind.INSURANCE));
    expect(result.current.hint).toEqual({ kind: "none" });

    act(() => result.current.onKindChange(BookingKind.ACTIVITY));
    act(() => result.current.onStartDateChange(new Date(2027, 5, 1, 12)));
    expect(result.current.hint).toEqual({ kind: "outside" });
  });

  it("SHOULD pick travelers, then go back to all travelers", () => {
    const { result } = setup();

    act(() => result.current.onToggleTraveler("tr-1"));
    expect(result.current.allTravelers).toBe(false);
    expect(result.current.travelerIds).toEqual(["tr-1"]);
    act(() => result.current.onToggleTraveler("tr-1"));
    expect(result.current.travelerIds).toEqual([]);
    act(() => result.current.onAllTravelers());
    expect(result.current.allTravelers).toBe(true);
  });

  it("SHOULD fill the fields of a booking WHEN editing AND save only through the update", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ bookingId: "book-1", tripId: "trip-1" });

    const { result } = setup();

    expect(result.current.isEditing).toBe(true);
    expect(result.current.title).toBe("Hotel Alfama Lisboa");
    expect(result.current.code).toBe("HB-55120");
    expect(result.current.amount).toBe(342000);
    act(() => result.current.onStatusChange(BookingStatus.TO_BOOK));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "book-1", status: BookingStatus.TO_BOOK }),
    );
    expect(create.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD prefill the return flight AND open it from an edited flight", () => {
    booking.reset().withData(
      bookingDetailFixture({
        item: bookingFixture({
          from: "GRU",
          kind: BookingKind.FLIGHT,
          to: "LIS",
        }),
      }),
    );
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ bookingId: "book-1", tripId: "trip-1" });

    const { result } = setup();

    act(() => result.current.onReturn());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_booking_form",
      expect.objectContaining({
        from: "LIS",
        kind: BookingKind.FLIGHT,
        startDate: "2027-04-26",
        to: "GRU",
      }),
    );

    jest.mocked(useLocalSearchParams).mockReturnValue({
      from: "LIS",
      kind: "FLIGHT",
      startDate: "2027-04-26",
      to: "GRU",
      tripId: "trip-1",
    });
    expect(setup().result.current.from).toBe("LIS");
  });

  it("SHOULD name the refusals, delete after a confirmation AND close after a write", () => {
    create.reset().withError(new TripRefused("BOOKING_URL_INVALID") as never);
    expect(setup().result.current.failureKey).toBe(
      "travel.booking.errors.BOOKING_URL_INVALID",
    );

    create.reset().withError();
    expect(setup().result.current.failureKey).toBe(
      "travel.booking.errors.generic",
    );

    create.reset().withStatus("success");
    setup();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();

    create.reset();
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ bookingId: "book-1", tripId: "trip-1" });

    const { result } = setup();

    act(() => result.current.onDeleteRequest());
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("book-1");
  });

  it("SHOULD keep the picked files, refuse the bad ones AND drop one (spec 152 FR 14)", async () => {
    jest.mocked(pickFiles).mockResolvedValue({
      files: [
        { name: "a.pdf", size: 2048, type: "application/pdf", uri: "u1" },
        { name: "b.exe", size: 1, type: "", uri: "u2" },
      ],
      status: "ok",
    });

    const { result } = setup();

    await act(async () => result.current.onPickFiles());

    expect(result.current.files).toEqual([{ name: "a.pdf", size: "2 KB" }]);
    expect(result.current.fileNotice).toBe("travel.attachments.error.type");

    jest.mocked(pickFiles).mockResolvedValue({ status: "cancelled" });
    await act(async () => result.current.onPickFiles());
    expect(result.current.files).toHaveLength(1);

    act(() => result.current.onRemoveFile(0));
    expect(result.current.files).toEqual([]);
  });

  it("SHOULD stop at 10 files with the limit notice", async () => {
    jest.mocked(pickFiles).mockResolvedValue({
      files: Array.from({ length: 11 }, (_, index) => ({
        name: `${index}.pdf`,
        size: 1,
        type: "application/pdf",
        uri: `u${index}`,
      })),
      status: "ok",
    });

    const { result } = setup();

    await act(async () => result.current.onPickFiles());

    expect(result.current.files).toHaveLength(10);
    expect(result.current.fileNotice).toBe("travel.attachments.error.limit");
  });

  it("SHOULD open the detail with the files waiting WHEN the booking is created with files", async () => {
    jest.mocked(pickFiles).mockResolvedValue({
      files: [{ name: "a.pdf", size: 10, type: "application/pdf", uri: "u1" }],
      status: "ok",
    });

    const { rerender, result } = setup();

    await act(async () => result.current.onPickFiles());

    create.withData({ id: "book-9" }).withStatus("success");
    rerender({});

    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "travel_booking",
      {
        bookingId: "book-9",
        tripId: "trip-1",
      },
    );
    expect(takePendingAttachments("book-9")).toHaveLength(1);
    expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  });
});
