import { fireEvent, render, screen } from "@tests";

import { TripGroupType } from "@domain/entities/travel/TripExpenseEntities";
import { TripPhase } from "@domain/entities/travel/TripReportEntities";
import {
  expenseFixture,
  expensesVmFixture,
  tripFixture,
} from "@screens/Travel/mocks/fixtures";

import { TripExpensesVM, useTripExpensesViewModel } from "../../hooks";
import ExpensesSection from "./";

jest.mock("../../hooks");

const ids = {
  add: "travel.expenses.add",
  bring: "travel.expenses.bring",
  empty: "travel.expenses.empty",
  error: "travel.expenses.error",
  loading: "travel.expenses.loading",
  loadMore: "travel.expenses.load-more",
  removeConfirm: "travel.expenses.remove-confirm",
  row: "travel.expenses.row",
  rowActions: "travel.expenses.row-actions",
  rowOpen: "travel.expenses.row-open",
  rowRemove: "travel.expenses.row-remove",
  total: "travel.expenses.total",
};

function rowOf(overrides: Record<string, unknown>) {
  const base = expensesVmFixture().days[0].rows[0];

  return { ...base, ...overrides };
}

function setup(
  overrides: Partial<TripExpensesVM> = {},
  canWrite = true,
  filter?: { onClear: () => void },
  date?: { onClear: () => void; value: string },
) {
  const vm = expensesVmFixture(overrides);

  jest.mocked(useTripExpensesViewModel).mockReturnValue(vm);
  render(
    <ExpensesSection
      budgetFilter={filter ? { id: "line-1", name: "Hotels" } : undefined}
      canWrite={canWrite}
      dateFilter={date?.value}
      onClearDateFilter={date?.onClear}
      onClearFilter={filter?.onClear}
      trip={tripFixture()}
    />,
  );

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ExpensesSection (spec 144)", () => {
  it("SHOULD show the title, the totals and the day with its rows", () => {
    setup();

    expect(
      screen.getByTestId("travel.expenses.title").props.children,
    ).toContain("travel.expenses.title");
    expect(screen.getByTestId(`${ids.total}-BRL`)).toBeOnTheScreen();
    expect(screen.getByText("10 MAR 2027")).toBeOnTheScreen();
    expect(screen.getAllByTestId(ids.row)).toHaveLength(1);
  });

  it("SHOULD offer Bring existing and Add expense only to a writer", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.bring));
    fireEvent.press(screen.getByTestId(ids.add));

    expect(vm.onBring).toHaveBeenCalled();
    expect(vm.onAdd).toHaveBeenCalled();
    screen.unmount();

    setup({ canWrite: false }, false);

    expect(screen.queryByTestId(ids.bring)).toBeNull();
    expect(screen.queryByTestId(ids.add)).toBeNull();
  });

  it("SHOULD describe a personal row, an installment, a transfer AND a projected row", () => {
    const personal = rowOf({
      canOpen: false,
      canRemove: false,
      payerName: "Ana",
      personal: true,
      sourceName: undefined,
    });
    const installment = rowOf({
      id: "plan",
      installment: { count: 10, number: 3 },
      title: "Flights",
    });
    const transfer = rowOf({
      id: "tr",
      isTransfer: true,
      outsideTotal: true,
      title: "Buy euros",
    });
    const projected = rowOf({ id: "pr", projected: true, title: "Insurance" });

    setup({
      days: [
        {
          date: "2027-03-10",
          label: "10 MAR 2027",
          rows: [personal, installment, transfer, projected],
        },
      ],
    } as never);

    expect(screen.getByText(/travel\.expenses\.personalOf/)).toBeOnTheScreen();
    expect(screen.getByText("travel.expenses.readOnly")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.expenses\.installmentOf/),
    ).toBeOnTheScreen();
    expect(screen.getByText("travel.expenses.outsideTotal")).toBeOnTheScreen();
    expect(screen.getByText(/travel\.expenses\.projected/)).toBeOnTheScreen();
    expect(screen.getByText(/travel\.expenses\.transfer/)).toBeOnTheScreen();
  });

  it("SHOULD open the menu of a row with Open in Finances and Remove from trip", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.rowActions));
    fireEvent.press(screen.getByTestId(ids.rowOpen));

    expect(vm.onOpenInFinance).toHaveBeenCalledWith(vm.days[0].rows[0]);

    fireEvent.press(screen.getByTestId(ids.rowActions));
    fireEvent.press(screen.getByTestId(ids.rowRemove));

    expect(vm.onRemoveRequest).toHaveBeenCalledWith(vm.days[0].rows[0]);
  });

  it("SHOULD give no menu to a row nobody can open or remove", () => {
    setup({
      days: [
        {
          date: "2027-03-10",
          label: "10 MAR 2027",
          rows: [rowOf({ canOpen: false, canRemove: false })],
        },
      ],
    } as never);

    expect(screen.queryByTestId(ids.rowActions)).toBeNull();
  });

  it("SHOULD say loading, failed AND empty", () => {
    const loading = setup({ days: [], isLoading: true } as never);

    expect(screen.getByTestId(ids.loading)).toBeOnTheScreen();
    screen.unmount();

    const failed = setup({
      days: [],
      errorKey: "travel.expenses.error",
    } as never);

    fireEvent.press(screen.getByText("common.actions.tryAgain"));
    expect(failed.onRetry).toHaveBeenCalled();
    expect(loading.onRetry).not.toHaveBeenCalled();
    screen.unmount();

    setup({ days: [], isEmpty: true, totals: [] } as never);

    expect(screen.getByTestId(ids.empty)).toBeOnTheScreen();
  });

  it("SHOULD load more rows", () => {
    const vm = setup({ hasMore: true });

    fireEvent.press(screen.getByTestId(ids.loadMore));

    expect(vm.onLoadMore).toHaveBeenCalled();
  });

  it("SHOULD ask the scope of an installment row AND confirm the removal", () => {
    const item = expenseFixture({
      groupType: TripGroupType.INSTALLMENT_PLAN,
      installment: { count: 10, number: 3 },
    });
    const row = rowOf({ installment: item.installment, item });
    const vm = setup({
      removing: { row, scoped: "INSTALLMENT" },
    } as never);

    expect(
      screen.getByTestId("travel.expenses.remove-scope-ONLY_THIS"),
    ).toBeOnTheScreen();
    expect(screen.getByText(/travel\.remove\.bodyScope/)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(ids.removeConfirm));
    expect(vm.onRemoveConfirm).toHaveBeenCalled();
  });

  it("SHOULD word the removal of a series occurrence AND of a plain row", () => {
    const series = rowOf({ occurrence: { number: 2 } });

    setup({ removing: { row: series, scoped: "SERIES" } } as never);

    expect(screen.getByText(/travel\.remove\.bodyScope/)).toBeOnTheScreen();
    screen.unmount();

    setup({ removing: { row: rowOf({}), scoped: undefined } } as never);

    expect(screen.getByText("travel.remove.bodyPlain")).toBeOnTheScreen();
    expect(
      screen.queryByTestId("travel.expenses.remove-scope-ONLY_THIS"),
    ).toBeNull();
  });

  it("SHOULD show Total ≈ R$, the estimated amount in the BRL tile AND the rows without a rate (spec 145 rule 21)", () => {
    setup({
      approx: {
        approxBrl: 2314090,
        approxMissing: 2,
        estimatedBrl: 76015,
        estimatedCount: 3,
      },
      showApprox: true,
      totals: [
        { currency: "BRL", planned: 0, spent: 1918040 },
        { currency: "EUR", planned: 0, spent: 64640 },
      ],
    } as never);

    expect(screen.getByTestId("travel.expenses.approx")).toBeOnTheScreen();
    expect(screen.getByText("travel.expenses.approxTotal")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.expenses\.approxMissing/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.expenses\.includesEstimated/),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide Total ≈ R$ WHEN every row is BRL", () => {
    setup();

    expect(screen.queryByTestId("travel.expenses.approx")).toBeNull();
  });

  it("SHOULD list the estimated rows with Confirm, or who confirms WHEN another member's personal row (spec 145 rule 20)", () => {
    function estimated(overrides: Record<string, unknown>) {
      return rowOf({
        item: expenseFixture({
          estimated: true,
          original: { amount: 3850, currency: "EUR", fxRate: "6.123400" },
        }),
        ...overrides,
      });
    }
    const vm = setup({
      estimatedRows: [
        estimated({ id: "mine", title: "Jantar" }),
        estimated({
          canOpen: false,
          id: "hers",
          payerName: "Ana",
          title: "Hotel",
        }),
      ],
    } as never);

    expect(
      screen.getByTestId("travel.expenses.estimated.block"),
    ).toBeOnTheScreen();
    expect(screen.getAllByTestId("travel.expenses.estimated.row")).toHaveLength(
      2,
    );
    expect(
      screen.getByText(/travel\.expenses\.estimatedOnly/),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getAllByTestId("travel.expenses.estimated.confirm")[0],
    );

    expect(vm.onConfirmAmount).toHaveBeenCalledWith(vm.estimatedRows[0]);
  });

  it("SHOULD show three estimated rows AND See all for the rest", () => {
    const rows = ["a", "b", "c", "d"].map((id) =>
      rowOf({ id, item: expenseFixture({ estimated: true, id }), title: id }),
    );
    const vm = setup({ estimatedRows: rows } as never);

    expect(screen.getAllByTestId("travel.expenses.estimated.row")).toHaveLength(
      3,
    );

    fireEvent.press(screen.getByTestId("travel.expenses.estimated.seeAll"));

    expect(vm.onToggleEstimated).toHaveBeenCalled();
  });

  it("SHOULD show every estimated row once expanded AND offer Confirm real amount in the row menu", () => {
    const rows = ["a", "b", "c", "d"].map((id) =>
      rowOf({ id, item: expenseFixture({ estimated: true, id }), title: id }),
    );

    setup({ estimatedRows: rows, isEstimatedExpanded: true } as never);

    expect(screen.getAllByTestId("travel.expenses.estimated.row")).toHaveLength(
      4,
    );
    expect(screen.queryByTestId("travel.expenses.estimated.seeAll")).toBeNull();
  });

  it("SHOULD mark the estimated rows of the list AND give them Confirm real amount in the menu", () => {
    const row = rowOf({
      item: expenseFixture({
        estimated: true,
        original: { amount: 3850, currency: "EUR", fxRate: "6.123400" },
      }),
    });
    const vm = setup({
      days: [{ date: "2027-03-10", label: "10 MAR 2027", rows: [row] }],
    } as never);

    expect(screen.getByText("financial.estimated")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(ids.rowActions));
    fireEvent.press(screen.getByTestId("travel.expenses.estimated.confirm"));

    expect(vm.onConfirmAmount).toHaveBeenCalledWith(row);
  });

  it("SHOULD show the budget filter chip AND clear it (spec 146)", () => {
    const onClear = jest.fn();

    setup({}, true, { onClear });

    expect(screen.getByTestId("travel.expenses.filterChip")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.expenses.filterChip-remove"));

    expect(onClear).toHaveBeenCalled();
    expect(useTripExpensesViewModel).toHaveBeenCalledWith(
      expect.anything(),
      true,
      "line-1",
      undefined,
      undefined,
    );
  });

  it("SHOULD show the date chip AND clear it (spec 147)", () => {
    const onClearDate = jest.fn();

    setup({}, true, undefined, { onClear: onClearDate, value: "2027-04-13" });

    expect(screen.getByTestId("travel.expenses.dateChip")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.expenses.dateChip-remove"));

    expect(onClearDate).toHaveBeenCalled();
    expect(useTripExpensesViewModel).toHaveBeenCalledWith(
      expect.anything(),
      true,
      undefined,
      "2027-04-13",
      undefined,
    );
  });

  it("SHOULD show the phase chip AND clear it (spec 148)", () => {
    const onClearPhase = jest.fn();

    jest.mocked(useTripExpensesViewModel).mockReturnValue(expensesVmFixture());
    render(
      <ExpensesSection
        canWrite
        onClearPhaseFilter={onClearPhase}
        phaseFilter={TripPhase.BEFORE}
        trip={tripFixture()}
      />,
    );

    expect(screen.getByTestId("travel.expenses.phaseChip")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.expenses.phaseChip-remove"));

    expect(onClearPhase).toHaveBeenCalled();
    expect(useTripExpensesViewModel).toHaveBeenCalledWith(
      expect.anything(),
      true,
      undefined,
      undefined,
      "BEFORE",
    );
  });
});
