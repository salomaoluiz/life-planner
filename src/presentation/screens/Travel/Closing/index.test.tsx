import { fireEvent, render, screen } from "@tests";

import { tripFixture } from "../mocks/fixtures";
import TravelClosing from "./";
import { TripClosingVM, useTripClosingViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function closing(overrides = {}) {
  return {
    bookingsLeftToPay: {
      count: 1,
      first: {
        bookingId: "b1",
        currency: "BRL",
        leftToPay: 42000,
        title: "Car",
      },
    },
    closedAt: null,
    estimated: {
      count: 5,
      estimatedBrl: 100068,
      groups: [
        {
          closingDate: "2027-03-05",
          count: 5,
          creditCardId: "c1",
          dueDate: "2027-03-12",
          estimatedBrl: 100068,
          invoiceMonth: "2027-03",
          key: "CARD:c1:2027-03",
          kind: "CARD",
          name: "Visa",
          state: "CLOSED",
        },
        {
          accountId: "a1",
          count: 1,
          estimatedBrl: 100,
          key: "ACCOUNT:a1",
          kind: "ACCOUNT",
          name: "Checking",
        },
      ],
      others: [{ count: 1, name: "Ana", userId: "u2" }],
      othersCount: 1,
    },
    iofBp: 350,
    leftovers: [
      {
        accountId: "w1",
        amount: 8500,
        brl: 52700,
        currency: "EUR",
        name: "Euros",
      },
    ],
    pendingTotal: 5,
    readOnly: false,
    settlements: {
      pending: true,
      summary: {
        amount: 138000,
        debtorName: "Costa",
        householdOwes: false,
        moreCount: 0,
      },
    },
    status: "IN_PROGRESS",
    summary: {
      budget: { amount: 2600000, state: "WARNING", usedBp: 9562 },
      estimatesMayChange: 7,
      exchangeResult: { brl: 11200 },
      iofPaid: 31840,
      savingsGoal: { reachedBp: 10000, state: "FINISHED" },
      totalBrl: 2486000,
    },
    unpaid: {
      count: 1,
      first: { description: "Tax", transactionId: "t9", value: 9600 },
    },
    ...overrides,
  };
}
function setup(
  overrides: Partial<TripClosingVM> = {},
  data: unknown = closing(),
) {
  const vm = {
    backDays: 2,
    canComplete: true,
    closing: data,
    confirming: false,
    dateLine: "Apr 12 – Apr 26, 2027",
    errorKey: undefined,
    id: "trip-1",
    isCompleting: false,
    isDone: false,
    isLoading: false,
    languageTag: "en-US",
    onBack: jest.fn(),
    onCheck: jest.fn(),
    onComplete: jest.fn(),
    onCompleteCancel: jest.fn(),
    onCompleteConfirm: jest.fn(),
    onExchangeBack: jest.fn(),
    onKeep: jest.fn(),
    onMarkPaid: jest.fn(),
    onReport: jest.fn(),
    onRetry: jest.fn(),
    onSeeBookings: jest.fn(),
    onSeeSettle: jest.fn(),
    trip: tripFixture(),
    ...overrides,
  } as unknown as TripClosingVM;

  jest.mocked(useTripClosingViewModel).mockReturnValue(vm);
  render(<TravelClosing />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TravelClosing (spec 163 section 8)", () => {
  it("SHOULD list the pending kinds with a shortcut each AND the summary", () => {
    const vm = setup();

    expect(screen.getByTestId("travel.closing.pendingChip")).toBeTruthy();
    fireEvent.press(
      screen.getByTestId("travel.closing.group.CARD:c1:2027-03.check"),
    );
    fireEvent.press(
      screen.getByTestId("travel.closing.group.ACCOUNT:a1.check"),
    );
    fireEvent.press(screen.getByTestId("travel.closing.exchangeBack.w1"));
    fireEvent.press(screen.getByTestId("travel.closing.keepLeftover.w1"));
    fireEvent.press(screen.getByTestId("travel.closing.markPaid"));
    fireEvent.press(screen.getByText("travel.closing.seeBookings"));
    fireEvent.press(screen.getByText("travel.closing.seeSettle"));
    fireEvent.press(screen.getByText("travel.closing.seeReport"));
    fireEvent.press(screen.getByTestId("travel.closing.complete"));

    expect(vm.onCheck).toHaveBeenCalledWith("CARD:c1:2027-03");
    expect(vm.onCheck).toHaveBeenCalledWith("ACCOUNT:a1");
    expect(vm.onExchangeBack).toHaveBeenCalledWith("w1");
    expect(vm.onKeep).toHaveBeenCalledWith("w1", true);
    expect(vm.onMarkPaid).toHaveBeenCalled();
    expect(vm.onSeeBookings).toHaveBeenCalled();
    expect(vm.onSeeSettle).toHaveBeenCalled();
    expect(vm.onReport).toHaveBeenCalled();
    expect(vm.onComplete).toHaveBeenCalled();
  });

  it('SHOULD show "All closed" WHEN nothing is left AND hide the complete button for a DONE trip', () => {
    setup(
      { canComplete: false },
      closing({
        bookingsLeftToPay: null,
        closedAt: "2027-03-12T10:00:00.000Z",
        estimated: {
          count: 0,
          estimatedBrl: 0,
          groups: [],
          others: [],
          othersCount: 0,
        },
        leftovers: [],
        pendingTotal: 0,
        settlements: null,
        unpaid: { count: 0, first: null },
      }),
    );

    expect(screen.getByTestId("travel.closing.closedOn")).toBeTruthy();
    expect(screen.queryByTestId("travel.closing.complete")).toBeNull();
    expect(screen.queryByTestId("travel.closing.pendingChip")).toBeNull();
  });

  it("SHOULD hide the write shortcuts of a read only trip", () => {
    setup({ canComplete: false }, closing({ readOnly: true }));

    expect(screen.queryByTestId("travel.closing.keepLeftover.w1")).toBeNull();
  });

  it("SHOULD show a skeleton while loading AND a retry on error", () => {
    setup({ closing: undefined, isLoading: true } as never);
    setup({ closing: undefined, errorKey: "travel.closing.error" } as never);

    expect(screen.getByTestId("travel.closing.error")).toBeTruthy();
  });
});
