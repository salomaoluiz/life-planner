import { fireEvent, render, screen } from "@tests";

import { TripGroupType } from "@domain/entities/travel/TripExpenseEntities";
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

function setup(overrides: Partial<TripExpensesVM> = {}, canWrite = true) {
  const vm = expensesVmFixture(overrides);

  jest.mocked(useTripExpensesViewModel).mockReturnValue(vm);
  render(<ExpensesSection canWrite={canWrite} trip={tripFixture()} />);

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
});
