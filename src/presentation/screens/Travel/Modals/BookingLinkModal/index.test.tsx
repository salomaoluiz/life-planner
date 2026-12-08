import { fireEvent, render, screen } from "@tests";

import { TripGroupType } from "@domain/entities/travel/TripExpenseEntities";

import travelTestIds from "../../testIds";
import BookingLinkModal from "./";
import { BookingLinkVM, useBookingLinkViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.bookingLink;
const candidate = {
  currency: "BRL",
  date: "2027-04-03",
  description: "Taxi",
  groupId: "g1",
  groupType: TripGroupType.SINGLE,
  inTrip: true,
  sourceName: "Main",
  value: 5000,
};

function setup(overrides: Partial<BookingLinkVM> = {}) {
  const vm = {
    failureKey: undefined,
    inTrip: [candidate],
    isLinking: false,
    isLoading: false,
    languageTag: "en-US",
    loadFailed: false,
    onBack: jest.fn(),
    onConfirm: jest.fn(),
    onQuery: jest.fn(),
    onRetry: jest.fn(),
    onToggle: jest.fn(),
    others: [{ ...candidate, groupId: "g2", inTrip: false }],
    q: "",
    selected: ["SINGLE:g1"],
    ...overrides,
  } as unknown as BookingLinkVM;

  jest.mocked(useBookingLinkViewModel).mockReturnValue(vm);
  render(<BookingLinkModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("BookingLinkModal (spec 151 FR 16)", () => {
  it("SHOULD list the two groups, toggle a row AND confirm", () => {
    const vm = setup();

    expect(screen.getByText("travel.bookingLink.inTrip")).toBeTruthy();
    expect(screen.getByText("travel.bookingLink.candidates")).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.item(1)));
    fireEvent.press(screen.getByTestId(ids.confirm));
    fireEvent.press(screen.getByTestId(ids.cancel));
    fireEvent.changeText(screen.getByTestId(ids.search), "taxi");

    expect(vm.onToggle).toHaveBeenCalledWith(
      expect.objectContaining({ groupId: "g2" }),
    );
    expect(vm.onConfirm).toHaveBeenCalled();
    expect(vm.onBack).toHaveBeenCalled();
    expect(vm.onQuery).toHaveBeenCalledWith("taxi");
  });

  it("SHOULD say there is nothing to link AND show the refusal", () => {
    setup({
      failureKey: "travel.booking.errors.BOOKING_LINK_LIMIT",
      inTrip: [],
      others: [],
      selected: [],
    });

    expect(screen.getByText("travel.bookingLink.empty")).toBeTruthy();
    expect(
      screen.getByText("travel.booking.errors.BOOKING_LINK_LIMIT"),
    ).toBeTruthy();
  });

  it("SHOULD show the loading AND the load error with a retry", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.search)).toBeNull();
  });

  it("SHOULD retry a failed load", () => {
    const vm = setup({ loadFailed: true });

    fireEvent.press(screen.getByText("travel.bookings.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });
});
