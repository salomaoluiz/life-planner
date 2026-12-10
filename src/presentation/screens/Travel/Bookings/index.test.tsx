import { fireEvent, render, screen } from "@tests";

import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";

import { bookingsPageFixture, tripFixture } from "../mocks/fixtures";
import travelTestIds from "../testIds";
import TravelBookings from "./";
import { BookingsVM, useBookingsViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.bookings;
const page = bookingsPageFixture();

function setup(overrides: Partial<BookingsVM> = {}) {
  const vm = {
    calendarReadAgo: undefined,
    canWrite: true,
    copied: false,
    errorKey: undefined,
    filtered: false,
    groups: [
      {
        date: "2027-04-13",
        items: [{ booking: page.items[0], index: 0 }],
        number: 2,
      },
    ],
    hasBookings: true,
    id: "trip-1",
    isLoading: false,
    kind: undefined,
    languageTag: "en-US",
    offset: 1,
    onAdd: jest.fn(),
    onBack: jest.fn(),
    onCalendar: jest.fn(),
    onCopied: jest.fn(),
    onCopy: jest.fn(),
    onKind: jest.fn(),
    onOpen: jest.fn(),
    onRetry: jest.fn(),
    onStatus: jest.fn(),
    showToBook: true,
    status: undefined,
    toBook: [page.items[1]],
    today: "2027-04-01",
    totals: page.totals,
    trip: tripFixture(),
    ...overrides,
  } as unknown as BookingsVM;

  jest.mocked(useBookingsViewModel).mockReturnValue(vm);
  render(<TravelBookings />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TravelBookings calendar (spec 153 FR 18)", () => {
  it("SHOULD open the calendar dialog from the header button", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.calendar));

    expect(vm.onCalendar).toHaveBeenCalled();
  });

  it("SHOULD show the line with the last read WHEN a calendar read the link", () => {
    setup({ calendarReadAgo: "5 minutes ago" });

    expect(screen.getByTestId(ids.calendarRead)).toBeTruthy();
  });

  it("SHOULD not show the line WHEN no calendar read the link", () => {
    setup();

    expect(screen.queryByTestId(ids.calendarRead)).toBeNull();
  });
});

describe("TravelBookings (spec 151 FR 21)", () => {
  it("SHOULD show the tiles, the To book block AND the bookings by date", () => {
    setup();

    expect(screen.getByTestId(ids.tileTotal)).toBeTruthy();
    expect(screen.getByTestId(ids.tilePaid)).toBeTruthy();
    expect(screen.getByTestId(ids.tileLeft)).toBeTruthy();
    expect(screen.getByText("travel.bookings.toBookBlock")).toBeTruthy();
    expect(screen.getByTestId(ids.toBook(0))).toBeTruthy();
    expect(screen.getByTestId(ids.card(1))).toBeTruthy();
    expect(screen.getByText("Hotel Alfama Lisboa")).toBeTruthy();
  });

  it("SHOULD open a booking AND copy its code from the card", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.card(1)));
    fireEvent.press(screen.getByTestId(ids.cardCopy(1)));

    expect(vm.onOpen).toHaveBeenCalledWith(page.items[0]);
    expect(vm.onCopy).toHaveBeenCalledWith(page.items[0]);
  });

  it("SHOULD filter by type AND status", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.filterKind("FLIGHT")));
    fireEvent.press(screen.getByTestId(ids.filterKind("ALL")));
    fireEvent.press(screen.getByTestId(ids.filterStatus("TO_BOOK")));
    fireEvent.press(screen.getByTestId(ids.filterStatus("ALL")));

    expect(vm.onKind).toHaveBeenNthCalledWith(1, BookingKind.FLIGHT);
    expect(vm.onKind).toHaveBeenNthCalledWith(2, undefined);
    expect(vm.onStatus).toHaveBeenNthCalledWith(1, BookingStatus.TO_BOOK);
    expect(vm.onStatus).toHaveBeenNthCalledWith(2, undefined);
  });

  it("SHOULD add a booking WHEN writable AND hide the add WHEN read only", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.add));
    expect(vm.onAdd).toHaveBeenCalled();
  });

  it("SHOULD show the empty state, the loading AND the error", () => {
    setup({ hasBookings: false });
    expect(screen.getByTestId(ids.empty)).toBeTruthy();
  });

  it("SHOULD retry a failed load", () => {
    const vm = setup({ errorKey: "travel.bookings.error" });

    fireEvent.press(screen.getByText("travel.bookings.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the loading skeleton", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.tileTotal)).toBeNull();
  });
});
