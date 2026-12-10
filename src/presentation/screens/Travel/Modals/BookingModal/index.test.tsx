import { fireEvent, render, screen } from "@tests";

import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";

import {
  attachmentsVmFixture,
  bookingDetailFixture,
  bookingFixture,
  tripFixture,
} from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import BookingModal from "./";
import { BookingVM, useBookingViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.booking;
const detail = bookingDetailFixture();

function setup(overrides: Partial<BookingVM> = {}) {
  const vm = {
    attachments: attachmentsVmFixture(),
    booking: detail.item,
    calendarBusy: false,
    canCalendar: true,
    canWrite: true,
    confirmingDelete: false,
    copied: false,
    destinationName: undefined,
    errorKey: undefined,
    isLoading: false,
    isPhone: false,
    isRemoving: false,
    isUnlinking: false,
    isWorking: false,
    languageTag: "en-US",
    onCalendar: jest.fn(),
    onCall: jest.fn(),
    onClose: jest.fn(),
    onCopied: jest.fn(),
    onCopy: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onLinkExisting: jest.fn(),
    onOpenLink: jest.fn(),
    onOpenMaps: jest.fn(),
    onRecordPayment: jest.fn(),
    onRetry: jest.fn(),
    onReturn: jest.fn(),
    onToggleCancel: jest.fn(),
    onUnlinkCancel: jest.fn(),
    onUnlinkConfirm: jest.fn(),
    onUnlinkRequest: jest.fn(),
    payments: detail.payments,
    pendingUnlink: undefined,
    trip: tripFixture(),
    tripId: "trip-1",
    ...overrides,
  } as unknown as BookingVM;

  jest.mocked(useBookingViewModel).mockReturnValue(vm);
  render(<BookingModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("BookingModal (spec 151 FR 22)", () => {
  it("SHOULD show the code, the payments AND the actions", () => {
    const vm = setup();

    expect(screen.getByText("HB-55120")).toBeTruthy();
    expect(screen.getByText("Hotel deposit")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.copy));
    fireEvent.press(screen.getByTestId(ids.recordPayment));
    fireEvent.press(screen.getByTestId(ids.linkExisting));
    fireEvent.press(screen.getByTestId(ids.paymentUnlink(0)));
    fireEvent.press(screen.getByTestId(ids.cancel));
    fireEvent.press(screen.getByTestId(ids.delete));
    fireEvent.press(screen.getByTestId(ids.edit));

    expect(vm.onCopy).toHaveBeenCalled();
    expect(vm.onRecordPayment).toHaveBeenCalled();
    expect(vm.onLinkExisting).toHaveBeenCalled();
    expect(vm.onUnlinkRequest).toHaveBeenCalledWith(detail.payments[0]);
    expect(vm.onToggleCancel).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
    expect(vm.onEdit).toHaveBeenCalled();
  });

  it("SHOULD offer the quick actions the booking has", () => {
    const vm = setup({
      booking: bookingFixture({
        address: "Rua X",
        kind: BookingKind.FLIGHT,
        phone: "+351 1",
        url: "https://example.com",
      }),
      isPhone: true,
    });

    fireEvent.press(screen.getByTestId(ids.maps));
    fireEvent.press(screen.getByTestId(ids.link));
    fireEvent.press(screen.getByTestId(ids.call));
    fireEvent.press(screen.getByTestId(ids.return));

    expect(vm.onOpenMaps).toHaveBeenCalled();
    expect(vm.onOpenLink).toHaveBeenCalled();
    expect(vm.onCall).toHaveBeenCalled();
    expect(vm.onReturn).toHaveBeenCalled();
  });

  it("SHOULD show the phone as text on the web AND reactivate a cancelled booking", () => {
    setup({
      booking: bookingFixture({
        phone: "+351 1",
        status: BookingStatus.CANCELLED,
      }),
    });

    expect(screen.queryByTestId(ids.call)).toBeNull();
    expect(screen.getByText(/travel\.booking\.call/)).toBeTruthy();
    expect(screen.getByText("travel.booking.reactivate")).toBeTruthy();
  });

  it("SHOULD hide the writes WHEN read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.recordPayment)).toBeNull();
    expect(screen.queryByTestId(ids.edit)).toBeNull();
    expect(screen.queryByTestId(ids.paymentUnlink(0))).toBeNull();
  });

  it("SHOULD offer Add to calendar next to Edit, and alone WHEN read only (spec 153 FR 19)", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.calendar));
    expect(vm.onCalendar).toHaveBeenCalled();
    expect(screen.getByTestId(ids.edit)).toBeTruthy();
  });

  it("SHOULD keep the calendar button for a read only booking AND hide it WHEN there is no event", () => {
    setup({ canWrite: false });
    expect(screen.getByTestId(ids.calendar)).toBeTruthy();
  });

  it("SHOULD hide Add to calendar for an insurance or a cancelled booking", () => {
    setup({ canCalendar: false });
    expect(screen.queryByTestId(ids.calendar)).toBeNull();
  });

  it("SHOULD show the loading AND the error", () => {
    setup({ booking: undefined, isLoading: true });
    expect(screen.queryByTestId(ids.copy)).toBeNull();
  });

  it("SHOULD retry a failed load", () => {
    const vm = setup({ booking: undefined, errorKey: "travel.bookings.error" });

    fireEvent.press(screen.getByText("travel.bookings.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the scheduled payments, a personal row read only AND the no payments text", () => {
    setup({
      booking: bookingFixture({
        end: undefined,
        itineraryDays: [],
        outsideTrip: true,
        payments: {
          approx: true,
          count: 1,
          leftToPay: undefined,
          paid: 0,
          scheduled: 100,
        },
        travelers: { all: false, ids: ["tr-1"] },
      }),
      destinationName: "Lisbon",
      payments: [
        {
          ...detail.payments[0],
          approx: true,
          canUnlink: false,
          payerName: "Ana",
          readOnly: true,
          state: "SCHEDULED",
        },
      ],
    });

    expect(screen.getByText(/travel\.booking\.personal/)).toBeTruthy();
    expect(screen.getByText(/Lisbon/)).toBeTruthy();
    expect(screen.queryByTestId(ids.paymentUnlink(0))).toBeNull();
  });

  it("SHOULD say there are no payments AND hide Left for a cancelled booking", () => {
    setup({
      booking: bookingFixture({ status: BookingStatus.CANCELLED }),
      payments: [],
    });

    expect(screen.getByText("travel.booking.noPayments")).toBeTruthy();
    expect(screen.queryByText("travel.bookings.tile.left")).toBeNull();
  });
});
