import { fireEvent, render, screen } from "@tests";

import {
  savingsGoalFixture,
  tripFixture,
} from "@screens/Travel/mocks/fixtures";
import { barShares } from "@screens/Travel/models/savingsModel";
import travelTestIds from "@screens/Travel/testIds";

import { SavingsSectionVM, useSavingsSectionViewModel } from "../../hooks";
import SavingsSection from "./";

jest.mock("../../hooks");

const ids = travelTestIds.savings;

function setup(overrides: Partial<SavingsSectionVM> = {}) {
  const vm = vmOf(overrides);

  jest.mocked(useSavingsSectionViewModel).mockReturnValue(vm);
  render(<SavingsSection canWrite trip={tripFixture()} />);

  return vm;
}

function vmOf(overrides: Partial<SavingsSectionVM> = {}): SavingsSectionVM {
  const goal = savingsGoalFixture();

  return {
    bar: barShares(goal),
    canAdjust: true,
    canCreateTransfer: true,
    canEdit: true,
    deadlineLabel: "Oct 9",
    errorKey: undefined,
    goal,
    hidden: false,
    isEmpty: false,
    isLoading: false,
    languageTag: "en-US",
    onAdjust: jest.fn(),
    onCreateTransfer: jest.fn(),
    onEdit: jest.fn(),
    onRetry: jest.fn(),
    percent: 41,
    readOnly: false,
    today: "2026-12-11",
    ...overrides,
  };
}

describe("SavingsSection (spec 161)", () => {
  it("SHOULD show the percent, the plan, the sources AND the transfer warning with its button", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByTestId(ids.percent)).toBeTruthy();
    expect(screen.getByText("travel.savings.state.ON_TRACK")).toBeTruthy();
    expect(screen.getByText("Trip piggy bank")).toBeTruthy();
    expect(screen.getByText("Trip CDB")).toBeTruthy();
    expect(screen.getByText("travel.savings.netEstimate")).toBeTruthy();
    expect(screen.getByTestId(ids.bar).props.accessibilityLabel).toBe(
      'travel.savings.barLabel {"left":59,"paid":25,"saved":16}',
    );

    fireEvent.press(screen.getByTestId(ids.adjust));
    fireEvent.press(screen.getByTestId(ids.edit));

    expect(vm.onAdjust).toHaveBeenCalled();
    expect(vm.onEdit).toHaveBeenCalled();
  });

  it("SHOULD show the previous month for a behind goal AND the caps and missing rates of the sources", () => {
    const goal = savingsGoalFixture({
      previousMonth: { needed: 80000, saved: 30000 },
      sources: [
        {
          ...savingsGoalFixture().sources[0],
          cap: 100000,
          rateMissing: true,
        },
      ],
      state: "BEHIND",
    });

    setup({ goal });

    expect(screen.getByText("travel.savings.state.BEHIND")).toBeTruthy();
    expect(screen.getByText(/travel.savings.previousMonth/)).toBeTruthy();
    expect(screen.getByText(/travel.savings.capped/)).toBeTruthy();
    expect(screen.getByText(/travel.savings.noRate/)).toBeTruthy();
  });

  it("SHOULD show only the plan WHEN there is no source AND hide the transfer buttons it cannot use", () => {
    setup({
      canCreateTransfer: false,
      goal: savingsGoalFixture({
        sources: [],
        state: "PLAN_ONLY",
        transfer: null,
      }),
    });

    expect(screen.getByText("travel.savings.planOnly")).toBeTruthy();
    expect(screen.queryByTestId(ids.transfer.create)).toBeNull();
  });

  it("SHOULD offer to create the transfer WHEN the goal has none", () => {
    const vm = setup({ goal: savingsGoalFixture({ transfer: null }) });

    fireEvent.press(screen.getByTestId(ids.transfer.create));

    expect(vm.onCreateTransfer).toHaveBeenCalled();
  });

  it("SHOULD show the result of a finished goal AND no plan or transfer", () => {
    setup({
      goal: savingsGoalFixture({
        monthsLeft: null,
        perMonth: null,
        result: {
          alreadyPaid: 910000,
          at: "2027-10-09",
          percentBp: 9467,
          saved: 510000,
          total: 1420000,
        },
        state: "FINISHED",
        thisMonth: null,
      }),
    });

    expect(screen.getByTestId(ids.result)).toBeTruthy();
    expect(screen.getByText("travel.savings.state.FINISHED")).toBeTruthy();
    expect(screen.queryByTestId(ids.perMonth)).toBeNull();
    expect(screen.queryByTestId(ids.transfer.section)).toBeNull();
  });

  it("SHOULD show no plan WHEN the goal is done", () => {
    setup({ goal: savingsGoalFixture({ perMonth: 0, state: "DONE" }) });

    expect(screen.getByText("travel.savings.state.DONE")).toBeTruthy();
    expect(screen.queryByTestId(ids.perMonth)).toBeNull();
  });

  it("SHOULD offer to create the goal when there is none AND hide the button for a reader", () => {
    const vm = setup({ goal: null, isEmpty: true });

    fireEvent.press(screen.getByTestId(ids.create));

    expect(vm.onEdit).toHaveBeenCalled();
  });

  it("SHOULD not offer to create to a reader", () => {
    setup({ canEdit: false, goal: null, isEmpty: true });

    expect(screen.queryByTestId(ids.create)).toBeNull();
  });

  it("SHOULD show the skeleton while loading AND the error with a retry", () => {
    setup({ goal: null, isLoading: true });
    expect(screen.getByTestId(ids.loading)).toBeTruthy();
  });

  it("SHOULD retry WHEN the load failed", () => {
    const vm = setup({ errorKey: "travel.savings.error", goal: null });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD render nothing WHEN hidden", () => {
    setup({ hidden: true });

    expect(screen.queryByTestId(ids.section)).toBeNull();
  });
});
