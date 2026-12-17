import { fireEvent, render, screen } from "@tests";

import TripBudgetModal from "./";
import { TripBudgetVM, useTripBudgetViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<TripBudgetVM> = {}) {
  const vm = {
    attempted: false,
    canRemove: true,
    categoryNodes: [],
    confirmingRemove: false,
    currency: "EUR",
    dailyPerDay: 26666,
    dailyTotal: 400000,
    errorKey: undefined,
    failureKey: undefined,
    ideaEstimateText: undefined,
    isLoading: false,
    isNotFound: false,
    isRemoving: false,
    isSaving: false,
    languageTag: "en-US",
    lines: [
      {
        amount: 800000,
        archived: false,
        categoryId: "cat-hotel",
        icon: "bed",
        inDaily: false,
        name: "Hotels",
        tint: "#7A5CC2",
      },
      {
        amount: 400000,
        archived: true,
        categoryId: "cat-food",
        icon: "food",
        inDaily: true,
        name: "Food",
        tint: "#C0792E",
      },
    ],
    onAddCategory: jest.fn(),
    onAddSuggestion: jest.fn(),
    onAmountChange: jest.fn(),
    onClose: jest.fn(),
    onDailyToggle: jest.fn(),
    onLineMove: jest.fn(),
    onLineRemove: jest.fn(),
    onOtherChange: jest.fn(),
    onOtherDailyToggle: jest.fn(),
    onRemoveCancel: jest.fn(),
    onRemoveConfirm: jest.fn(),
    onRemoveRequest: jest.fn(),
    onSave: jest.fn(),
    otherAmount: 150000,
    otherInDaily: true,
    pastTrips: [
      {
        archived: false,
        color: "#111111",
        icon: "tag",
        id: "tours",
        name: "Tours",
      },
    ],
    total: 1350000,
    tripDays: 15,
    tripName: "Portugal trip",
    usedInTrip: [
      {
        archived: false,
        color: "#222222",
        icon: "bus",
        id: "bus",
        name: "Bus",
      },
    ],
    ...overrides,
  } as unknown as TripBudgetVM;

  jest.mocked(useTripBudgetViewModel).mockReturnValue(vm);
  render(<TripBudgetModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TripBudgetModal (spec 146)", () => {
  it("SHOULD show the lines, Others, the total AND the suggestions", () => {
    setup();

    expect(screen.getByTestId("travel.budget.form.line.0")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.form.line.1")).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.budget.form.otherAmount"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.form.total")).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.budget.form.suggestion.0"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.budget.form.pastTrip.0"),
    ).toBeOnTheScreen();
  });

  it("SHOULD add a suggestion, remove a line AND save", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.budget.form.suggestion.0"));
    fireEvent.press(screen.getByTestId("travel.budget.form.line-remove.1"));
    fireEvent.press(screen.getByTestId("travel.budget.form.save"));

    expect(vm.onAddSuggestion).toHaveBeenCalledWith(vm.usedInTrip[0]);
    expect(vm.onLineRemove).toHaveBeenCalledWith("cat-food");
    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD cancel AND ask before removing the budget", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.budget.form.cancel"));
    fireEvent.press(screen.getByTestId("travel.budget.form.remove"));

    expect(vm.onClose).toHaveBeenCalled();
    expect(vm.onRemoveRequest).toHaveBeenCalled();
  });

  it("SHOULD hide Remove budget WHEN there is none AND show an inline error", () => {
    setup({ canRemove: false, errorKey: "travel.budget.errors.empty" });

    expect(screen.queryByTestId("travel.budget.form.remove")).toBeNull();
    expect(screen.getByTestId("travel.budget.form.error")).toBeOnTheScreen();
  });

  it("SHOULD show the empty hint WHEN there are no lines", () => {
    setup({ lines: [] });

    expect(screen.getByText("travel.budget.form.linesEmpty")).toBeOnTheScreen();
  });

  it("SHOULD show the idea estimate next to the total WHEN the trip kept one (spec 164 FR 16)", () => {
    setup({ ideaEstimateText: "R$ 38,000" });

    expect(
      screen.getByTestId("travel.budget.form.ideaEstimate"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('travel.idea.estimate.budgetRef {"amount":"R$ 38,000"}'),
    ).toBeOnTheScreen();
  });

  it("SHOULD toggle In daily per line AND on Others, and explain the daily spending (spec 147)", () => {
    const vm = setup();

    expect(
      screen.getByTestId("travel.budget.form.dailyCard"),
    ).toBeOnTheScreen();

    fireEvent(
      screen.getByTestId("travel.budget.form.inDaily.1"),
      "valueChange",
      false,
    );
    fireEvent(
      screen.getByTestId("travel.budget.form.otherInDaily"),
      "valueChange",
      false,
    );

    expect(vm.onDailyToggle).toHaveBeenCalledWith("cat-food", false);
    expect(vm.onOtherDailyToggle).toHaveBeenCalledWith(false);
  });

  it("SHOULD hide the chips and per-day line, fall back to BRL AND show loading, not found and failure states", () => {
    setup({
      currency: undefined,
      failureKey: "travel.budget.errors.generic",
      pastTrips: [],
      tripDays: 0,
      usedInTrip: [],
    });

    expect(screen.queryByText("travel.budget.form.usedInTrip")).toBeNull();
    expect(screen.queryByText("travel.budget.form.pastTrips")).toBeNull();
    expect(screen.queryByText(/travel\.budget\.form\.dailyPerDay/)).toBeNull();
    expect(
      screen.getByText("travel.budget.form.subtitleBrl"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.form.error")).toBeOnTheScreen();
    screen.unmount();

    setup({ isLoading: true });

    expect(screen.queryByTestId("travel.budget.form.total")).toBeNull();
    screen.unmount();

    const notFound = setup({ isNotFound: true });

    expect(screen.getByTestId("travel.budget.error")).toBeOnTheScreen();
    fireEvent.press(screen.getByText("common.actions.close"));
    expect(notFound.onClose).toHaveBeenCalled();
  });
});
