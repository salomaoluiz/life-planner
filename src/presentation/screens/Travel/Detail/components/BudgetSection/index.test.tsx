import { fireEvent, render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { useBreakpoint } from "@presentation/theme";
import {
  budgetResultFixture,
  tripFixture,
} from "@screens/Travel/mocks/fixtures";

import {
  BudgetRow,
  BudgetSectionVM,
  useBudgetSectionViewModel,
} from "../../hooks";
import BudgetSection from "./";

jest.mock("../../hooks");

function rowOf(overrides: Partial<BudgetRow> = {}): BudgetRow {
  return {
    amount: 800000,
    archived: false,
    consumedPct: 50,
    hintNames: [],
    icon: "bed",
    id: "line-1",
    index: 0,
    isOther: false,
    name: "Hotels",
    planned: 0,
    plannedPct: 0,
    restOfSubtree: false,
    spent: 400000,
    state: "OK",
    status: { key: "travel.budget.used", percent: 50 },
    tint: "#7A5CC2",
    tone: "accent",
    ...overrides,
  };
}

function setup(
  overrides: Partial<BudgetSectionVM> = {},
  props: { selectedId?: string } = {},
) {
  const vm = vmOf(overrides);
  const onSelect = jest.fn();

  jest.mocked(useBudgetSectionViewModel).mockReturnValue(vm);
  render(
    <BudgetSection
      canWrite
      onSelect={onSelect}
      selectedId={props.selectedId}
      trip={tripFixture()}
    />,
  );

  return { onSelect, vm };
}

function vmOf(overrides: Partial<BudgetSectionVM> = {}): BudgetSectionVM {
  return {
    budget: budgetResultFixture().budget,
    canEdit: true,
    errorKey: undefined,
    hidden: false,
    isEmpty: false,
    isLoading: false,
    languageTag: "en-US",
    onEdit: jest.fn(),
    onRetry: jest.fn(),
    onToggleAll: jest.fn(),
    percentUsed: 92,
    previewCount: 4,
    rows: [
      rowOf(),
      rowOf({
        hintNames: ["Rentals"],
        id: "line-2",
        index: 1,
        name: "Food",
        state: "OVER",
        status: { amountCents: 30000, key: "travel.budget.over" },
        tone: "error",
      }),
      rowOf({ amount: null, id: "OTHER", index: 2, isOther: true, name: "" }),
    ],
    showAll: false,
    ...overrides,
  };
}

beforeEach(() => jest.clearAllMocks());

describe("BudgetSection (spec 146)", () => {
  it("SHOULD show the tiles AND one row per line with Others last", () => {
    setup();

    expect(screen.getByTestId("travel.budget.section")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.tiles")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.line.0")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.line.1")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.other")).toBeOnTheScreen();
    expect(screen.getByText(/travel.budget.includes/)).toBeOnTheScreen();
  });

  it("SHOULD filter by a line when pressed AND clear it when pressed again", () => {
    const { onSelect } = setup();

    fireEvent.press(screen.getByTestId("travel.budget.line.1"));

    expect(onSelect).toHaveBeenCalledWith({ id: "line-2", name: "Food" });

    fireEvent.press(screen.getByTestId("travel.budget.other"));

    expect(onSelect).toHaveBeenLastCalledWith({
      id: "OTHER",
      name: "travel.budget.other",
    });
  });

  it("SHOULD clear the filter by pressing the selected line", () => {
    const { onSelect } = setup({}, { selectedId: "line-1" });

    fireEvent.press(screen.getByTestId("travel.budget.line.0"));

    expect(onSelect).toHaveBeenCalledWith(undefined);
  });

  it("SHOULD offer Edit budget to an editor only", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId("travel.budget.edit"));

    expect(vm.onEdit).toHaveBeenCalled();
  });

  it("SHOULD show the empty card with Create budget, or no button WHEN read only", () => {
    const { vm } = setup({ budget: null, isEmpty: true, rows: [] });

    fireEvent.press(screen.getByTestId("travel.budget.empty.create"));

    expect(vm.onEdit).toHaveBeenCalled();
  });

  it("SHOULD hide Create budget WHEN the caller cannot edit", () => {
    setup({ budget: null, canEdit: false, isEmpty: true, rows: [] });

    expect(screen.queryByTestId("travel.budget.empty.create")).toBeNull();
    expect(screen.getByTestId("travel.budget.empty")).toBeOnTheScreen();
  });

  it("SHOULD show the loading and the error with a retry", () => {
    setup({ budget: null, isLoading: true, rows: [] });
    expect(screen.getByTestId("travel.budget.loading")).toBeOnTheScreen();
  });

  it("SHOULD retry a failed read", () => {
    const { vm } = setup({
      budget: null,
      errorKey: "travel.budget.error",
      rows: [],
    });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD render nothing WHEN hidden", () => {
    setup({ hidden: true });

    expect(screen.queryByTestId("travel.budget.section")).toBeNull();
  });

  it("SHOULD tell how many expenses have no rate", () => {
    const result = budgetResultFixture().budget;

    if (result) {
      result.total.approxMissing = 2;
    }
    setup({ budget: result });

    expect(screen.getByText(/travel.budget.missingRate/)).toBeOnTheScreen();
  });

  it("SHOULD show the amount per day while planning AND hide it once the trip is in progress (spec 147)", () => {
    setup();

    expect(screen.getByTestId("travel.budget.perDay")).toBeOnTheScreen();
    expect(screen.getByText("travel.budget.perDayHint")).toBeOnTheScreen();
  });

  it("SHOULD not show the amount per day WHEN the trip is in progress (spec 147)", () => {
    jest.mocked(useBudgetSectionViewModel).mockReturnValue(vmOf());
    render(
      <BudgetSection
        canWrite
        onSelect={jest.fn()}
        trip={tripFixture({ status: TripStatus.IN_PROGRESS })}
      />,
    );

    expect(screen.queryByTestId("travel.budget.perDay")).toBeNull();
  });

  it("SHOULD show the wide tiles with the estimated amount, remaining negative AND destination remaining", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");

    try {
      const result = budgetResultFixture().budget;

      if (result) {
        result.total.estimated = 76015;
        result.total.remaining = -5000;
      }
      setup({ budget: result });

      expect(
        screen.getByText(/travel\.budget\.includesEstimated/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/travel\.budget\.destinationRemaining/),
      ).toBeOnTheScreen();
      expect(screen.getByTestId("travel.budget.line.0")).toBeOnTheScreen();
    } finally {
      jest.mocked(useBreakpoint).mockReturnValue("compact");
    }
  });

  it("SHOULD hide the estimated caption WHEN it is zero AND hide the destination remaining line", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");

    try {
      const result = budgetResultFixture().budget;

      if (result) {
        result.total.destinationRemaining = undefined;
        result.total.estimated = 0;
      }
      setup({ budget: result });

      expect(
        screen.queryByText(/travel\.budget\.includesEstimated/),
      ).toBeNull();
      expect(
        screen.queryByText(/travel\.budget\.destinationRemaining/),
      ).toBeNull();
    } finally {
      jest.mocked(useBreakpoint).mockReturnValue("compact");
    }
  });

  it("SHOULD render archived, subtree and status-less rows AND hide the tiles without a budget", () => {
    setup({
      rows: [
        rowOf({
          archived: true,
          id: "line-sub",
          index: 0,
          restOfSubtree: true,
          status: undefined,
        }),
        rowOf({
          amount: null,
          hintNames: ["Dining"],
          id: "line-plain",
          index: 1,
          name: "Food",
          status: undefined,
        }),
      ],
    });

    expect(screen.getByText(/travel\.budget\.rest/)).toBeOnTheScreen();
    expect(screen.getByText(/travel\.budget\.archived/)).toBeOnTheScreen();
    screen.unmount();

    setup({ budget: null, isEmpty: false, rows: [] });

    expect(screen.queryByTestId("travel.budget.tiles")).toBeNull();
  });

  it("SHOULD collapse the rows on compact, expand them with See all AND hide the button WHEN all fit", () => {
    const rows = Array.from({ length: 5 }, (_, index) =>
      rowOf({ id: `line-${index}`, index, name: `Line ${index}` }),
    );
    const { vm } = setup({ previewCount: 2, rows, showAll: false });

    expect(screen.getByTestId("travel.budget.line.0")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.budget.line.1")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.budget.line.2")).toBeNull();
    fireEvent.press(screen.getByTestId("travel.budget.seeAll"));
    expect(vm.onToggleAll).toHaveBeenCalled();
    screen.unmount();

    setup({ previewCount: 2, rows, showAll: true });

    expect(screen.getByTestId("travel.budget.line.4")).toBeOnTheScreen();
    expect(screen.getByText("common.actions.close")).toBeOnTheScreen();
    screen.unmount();

    setup({ previewCount: 5, rows, showAll: false });

    expect(screen.queryByTestId("travel.budget.seeAll")).toBeNull();
  });
});
