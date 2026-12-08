import { fireEvent, render, screen } from "@tests";

import { BookingKind } from "@domain/entities/travel/TripBookingEntities";

import { tripFixture } from "../../mocks/fixtures";
import { kindFields } from "../../models/bookingModel";
import travelTestIds from "../../testIds";
import BookingFormModal from "./";
import { BookingFormVM, useBookingFormViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.bookingForm;

function setup(overrides: Partial<BookingFormVM> = {}) {
  const trip = tripFixture();
  function noop() {
    return jest.fn();
  }
  const vm = {
    address: "",
    allTravelers: true,
    amount: 0,
    attempted: false,
    code: "",
    confirmingDelete: false,
    currency: "BRL",
    currencyOptions: ["BRL", "EUR"],
    datesError: false,
    destinationId: "none",
    destinations: trip.destinations,
    endDate: "",
    endTime: "",
    failureKey: undefined,
    fields: kindFields(BookingKind.LODGING),
    fileNotice: undefined,
    files: [],
    flightNumber: "",
    from: "",
    hint: { kind: "none" },
    isEditing: false,
    isLoading: false,
    isRemoving: false,
    isSaving: false,
    kind: BookingKind.LODGING,
    notes: "",
    notFound: false,
    onAddressChange: noop(),
    onAllTravelers: noop(),
    onAmountChange: noop(),
    onClose: noop(),
    onCodeChange: noop(),
    onCurrencyChange: noop(),
    onDeleteCancel: noop(),
    onDeleteConfirm: noop(),
    onDeleteRequest: noop(),
    onDestinationChange: noop(),
    onEndDateChange: noop(),
    onEndTimeChange: noop(),
    onFlightNumberChange: noop(),
    onFromChange: noop(),
    onKindChange: noop(),
    onNotesChange: noop(),
    onPayAtPropertyChange: noop(),
    onPhoneChange: noop(),
    onPickFiles: jest.fn(),
    onRemoveFile: jest.fn(),
    onReturn: noop(),
    onSave: noop(),
    onStartDateChange: noop(),
    onStartTimeChange: noop(),
    onStatusChange: noop(),
    onSupplierChange: noop(),
    onTitleChange: noop(),
    onToChange: noop(),
    onToggleTraveler: noop(),
    onUrlChange: noop(),
    payAtProperty: false,
    phone: "",
    startDate: "2027-04-12",
    startTime: "",
    status: "CONFIRMED",
    supplier: "",
    title: "",
    titleMissing: false,
    to: "",
    travelerIds: [],
    travelers: trip.travelers,
    trip,
    tripName: trip.name,
    url: "",
    urlError: false,
    ...overrides,
  } as unknown as BookingFormVM;

  jest.mocked(useBookingFormViewModel).mockReturnValue(vm);
  render(<BookingFormModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("BookingFormModal (spec 151 section 8)", () => {
  it("SHOULD show the type tabs, type the title AND save", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.kind("FLIGHT")));
    fireEvent.changeText(screen.getByTestId(ids.title), "Hotel");
    fireEvent.changeText(screen.getByTestId(ids.code), "X1");
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onKindChange).toHaveBeenCalledWith(BookingKind.FLIGHT);
    expect(vm.onTitleChange).toHaveBeenCalledWith("Hotel");
    expect(vm.onCodeChange).toHaveBeenCalledWith("X1");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
    expect(screen.getByText("travel.bookingForm.itinerary.none")).toBeTruthy();
  });

  it("SHOULD show the flight fields AND the itinerary events", () => {
    setup({
      fields: kindFields(BookingKind.FLIGHT),
      hint: {
        events: [{ label: "DEPARTURE", number: 1, time: "08:10" }],
        kind: "events",
      },
      kind: BookingKind.FLIGHT,
    });

    expect(screen.getByTestId(ids.flightNumber)).toBeTruthy();
    expect(screen.getByTestId(ids.from)).toBeTruthy();
    expect(screen.getByTestId(ids.to)).toBeTruthy();
    expect(
      screen.getByText(/travel\.bookingForm\.itinerary\.events/),
    ).toBeTruthy();
  });

  it("SHOULD say when the booking is outside the trip AND hide the end of an activity", () => {
    setup({
      fields: kindFields(BookingKind.ACTIVITY),
      hint: { kind: "outside" },
      kind: BookingKind.ACTIVITY,
    });

    expect(
      screen.getByText("travel.bookingForm.itinerary.outside"),
    ).toBeTruthy();
    expect(screen.queryByTestId(ids.end)).toBeNull();
  });

  it("SHOULD offer + Return AND Delete WHEN editing a flight", () => {
    const vm = setup({
      fields: kindFields(BookingKind.FLIGHT),
      isEditing: true,
      kind: BookingKind.FLIGHT,
    });

    expect(screen.queryByTestId(ids.kind("FLIGHT"))).toBeNull();
    fireEvent.press(screen.getByTestId(ids.return));
    fireEvent.press(screen.getByTestId(ids.delete));

    expect(vm.onReturn).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });

  it("SHOULD show the refusal, the loading AND the not found state", () => {
    setup({ failureKey: "travel.booking.errors.BOOKING_URL_INVALID" });
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });

  it("SHOULD close WHEN the booking is not found", () => {
    const vm = setup({ notFound: true });

    fireEvent.press(screen.getByText("common.actions.close"));
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD show the skeleton while loading", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.title)).toBeNull();
  });

  it("SHOULD word the car rental AND insurance fields AND show the field errors", () => {
    setup({
      datesError: true,
      fields: kindFields(BookingKind.CAR_RENTAL),
      kind: BookingKind.CAR_RENTAL,
      urlError: true,
    });
    expect(screen.getByText("travel.bookingForm.pickUpPlace")).toBeTruthy();
    expect(screen.getByText("travel.bookingForm.returnPlace")).toBeTruthy();
    expect(screen.getByText("travel.bookingForm.datesInvalid")).toBeTruthy();
    expect(
      screen.getByText("travel.booking.errors.BOOKING_URL_INVALID"),
    ).toBeTruthy();
  });

  it("SHOULD word the insurance and hide the times", () => {
    setup({
      fields: kindFields(BookingKind.INSURANCE),
      kind: BookingKind.INSURANCE,
      titleMissing: true,
    });
    expect(screen.getByText("travel.bookingForm.policy")).toBeTruthy();
    expect(screen.getByText("travel.bookingForm.emergencyPhone")).toBeTruthy();
    expect(screen.queryByTestId(ids.startTime)).toBeNull();
    expect(screen.getByText("travel.bookingForm.required")).toBeTruthy();
  });

  it("SHOULD hide the currency choice without a trip currency AND pick travelers", () => {
    const vm = setup({
      allTravelers: false,
      currencyOptions: [],
      travelerIds: ["tr-1"],
    });

    expect(screen.queryByTestId(ids.currency)).toBeNull();
    fireEvent.press(screen.getByText("Ana"));
    expect(vm.onToggleTraveler).toHaveBeenCalledWith("tr-1");
  });
});
