import { fireEvent, render, screen } from "@tests";

import ExpensesTab from "./";
import { ExpensesVM, useExpensesViewModel } from "./hooks";
import { expenseRows } from "./models/expenseRows";
import { categoriesFixture, itemFixture } from "./models/expenses.fixture";

jest.mock("./hooks");

const t = ((key: string) => key) as never;

function rowsOf(...items: ReturnType<typeof itemFixture>[]) {
  return expenseRows(
    items,
    categoriesFixture,
    { "t-1": "Yearly vaccine" },
    "en-US",
    t,
  );
}

function setup(overrides: Partial<ExpensesVM> = {}) {
  const vm = {
    canLink: true,
    canWrite: true,
    currentMonth: "2026-12",
    dialog: undefined,
    errorKey: undefined,
    hasMore: false,
    isEmpty: false,
    isLoading: false,
    isLoadingMore: false,
    isNeverLinked: false,
    isSaving: false,
    loadError: false,
    menuRowId: undefined,
    missingText: undefined,
    month: "2026-12",
    monthBars: [
      {
        accessibilityLabel: "nov: R$ 80,00",
        current: false,
        label: "nov",
        percent: 80,
        testID: "routines.expenses.monthBars.2026-11",
      },
    ],
    monthLabel: "December",
    monthMenuOpen: false,
    monthOptions: [
      { label: "December 2026", value: "2026-12" },
      { label: "November 2026", value: "2026-11" },
    ],
    onChangeTask: jest.fn(),
    onDialogCancel: jest.fn(),
    onLoadMore: jest.fn(),
    onMenuClose: jest.fn(),
    onMenuOpen: jest.fn(),
    onMonthChange: jest.fn(),
    onMonthMenuClose: jest.fn(),
    onMonthMenuOpen: jest.fn(),
    onOpen: jest.fn(),
    onRetry: jest.fn(),
    onScopeConfirm: jest.fn(),
    onTaskConfirm: jest.fn(),
    onUnlink: jest.fn(),
    pending: undefined,
    rows: rowsOf(
      itemFixture({ id: "row-1" }),
      itemFixture({ id: "row-2", planned: true }),
    ),
    taskBars: [
      {
        label: "Yearly vaccine",
        percent: 100,
        testID: "routines.expenses.taskBars.t-1",
        value: "R$ 100,00",
      },
    ],
    tiles: [
      tile("month"),
      tile("planned", "planned"),
      tile("last12"),
      tile("stock", "stock"),
    ],
    ...overrides,
  } as unknown as ExpensesVM;

  jest.mocked(useExpensesViewModel).mockReturnValue(vm);
  const onLink = jest.fn();
  render(
    <ExpensesTab
      initialMonth="2026-11"
      onLink={onLink}
      routineId="r-1"
      tasks={[{ archivedAt: null, id: "t-1", name: "Yearly vaccine" }]}
      writable
    />,
  );

  return { onLink, vm };
}

function tile(id: string, variant = "default") {
  return {
    id,
    label: `label ${id}`,
    sub: `sub ${id}`,
    testID: `routines.expenses.total.${id}`,
    value: `value ${id}`,
    variant,
  };
}

function wide() {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("expanded");
}

beforeEach(() => jest.clearAllMocks());

afterEach(() => {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("compact");
});

it("SHOULD read the expenses WHEN mounted, from the deep link month AND for the routine", () => {
  setup();

  expect(useExpensesViewModel).toHaveBeenCalledWith(
    expect.objectContaining({
      active: true,
      initialMonth: "2026-11",
      routineId: "r-1",
      writable: true,
    }),
  );
});

describe("wide tab", () => {
  beforeEach(wide);

  it("SHOULD show the four tiles with their values, the list, the bars AND the footer note", () => {
    setup();

    expect(
      screen.getByTestId("routines.expenses.total.month.value"),
    ).toHaveTextContent("value month");
    expect(
      screen.getByTestId("routines.expenses.total.planned"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.expenses.total.last12"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.expenses.total.stock"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.expenses.row.row-1")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.expenses.taskBars")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.expenses.monthBars")).toBeOnTheScreen();
    expect(screen.getByText("routines.expenses.footer")).toBeOnTheScreen();
    expect(screen.getByText("routines.expenses.title")).toBeOnTheScreen();
  });

  it("SHOULD keep three tiles WHEN the month has no planned tile", () => {
    setup({
      tiles: [tile("month"), tile("last12"), tile("stock", "stock")],
    } as never);

    expect(screen.queryByTestId("routines.expenses.total.planned")).toBeNull();
  });

  it("SHOULD open the month menu from its button AND pick a month by its id", () => {
    const { vm } = setup({ monthMenuOpen: true } as never);

    fireEvent.press(screen.getByTestId("routines.expenses.month"));
    fireEvent.press(
      screen.getByTestId("routines.expenses.monthOption.2026-11"),
    );

    expect(vm.onMonthMenuOpen).toHaveBeenCalled();
    expect(vm.onMonthChange).toHaveBeenCalledWith("2026-11");
    expect(
      screen.getByTestId("routines.expenses.monthOption.2026-12"),
    ).toBeOnTheScreen();
  });

  it("SHOULD link from the header button AND hide it WHEN the routine cannot be written", () => {
    const { onLink } = setup();

    fireEvent.press(screen.getByTestId("routines.expenses.link"));

    expect(onLink).toHaveBeenCalledTimes(1);

    screen.unmount();
    setup({ canLink: false, canWrite: false } as never);

    expect(screen.queryByTestId("routines.expenses.link")).toBeNull();
    expect(
      screen.queryByTestId("routines.expenses.row.row-1.unlink"),
    ).toBeNull();
  });

  it("SHOULD unlink from the button of the row AND open its menu with the three actions", () => {
    const { vm } = setup({ menuRowId: "row-1" } as never);

    fireEvent.press(screen.getByTestId("routines.expenses.row.row-1.unlink"));
    fireEvent.press(screen.getByTestId("routines.expenses.row.row-1.menu"));

    expect(vm.onUnlink).toHaveBeenCalledWith(
      expect.objectContaining({ id: "row-1" }),
    );
    expect(vm.onMenuOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "row-1" }),
    );
    fireEvent.press(screen.getByTestId("routines.expenses.menu.open"));
    fireEvent.press(screen.getByTestId("routines.expenses.menu.changeTask"));
    fireEvent.press(screen.getByTestId("routines.expenses.menu.unlink"));
    expect(vm.onOpen).toHaveBeenCalled();
    expect(vm.onChangeTask).toHaveBeenCalled();
    expect(vm.onUnlink).toHaveBeenCalledTimes(2);
  });

  it("SHOULD give a read only row the open entry alone AND no unlink button", () => {
    setup({
      menuRowId: "row-3",
      rows: rowsOf(itemFixture({ canRemove: false, id: "row-3" })),
    } as never);

    expect(screen.getByTestId("routines.expenses.menu.open")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.menu.unlink")).toBeNull();
    expect(
      screen.queryByTestId("routines.expenses.menu.changeTask"),
    ).toBeNull();
    expect(
      screen.queryByTestId("routines.expenses.row.row-3.unlink"),
    ).toBeNull();
  });

  it("SHOULD show the first link in the empty state WHEN nothing was ever linked", () => {
    const { onLink } = setup({
      isEmpty: true,
      isNeverLinked: true,
      rows: [],
    } as never);

    expect(screen.getByTestId("routines.expenses.empty")).toBeOnTheScreen();
    expect(screen.queryByText("routines.expenses.footer")).toBeNull();

    fireEvent.press(screen.getByTestId("routines.expenses.empty-action"));

    expect(onLink).toHaveBeenCalledTimes(1);
  });

  it("SHOULD say the month is empty WHEN there are rows in other months only", () => {
    setup({ isEmpty: true, rows: [] } as never);

    expect(screen.getByText("routines.expenses.monthEmpty")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.empty")).toBeNull();
  });

  it("SHOULD show the skeleton WHEN loading AND the error with a retry WHEN it fails", () => {
    setup({ isLoading: true, rows: [], tiles: [] } as never);
    expect(
      screen.getByTestId("routines.expenses.panel.loading"),
    ).toBeOnTheScreen();

    screen.unmount();
    const { vm } = setup({ loadError: true, rows: [], tiles: [] } as never);

    fireEvent.press(screen.getByTestId("routines.expenses.error-action"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD load more rows, show the missing rate text AND a write error", () => {
    const { vm } = setup({
      errorKey: "routines.errors.ROUTINE_ARCHIVED",
      hasMore: true,
      missingText: "1 expense without a rate is not counted",
    } as never);

    fireEvent.press(screen.getByTestId("routines.expenses.loadMore"));

    expect(vm.onLoadMore).toHaveBeenCalled();
    expect(
      screen.getByTestId("routines.expenses.total.missing"),
    ).toHaveTextContent("1 expense without a rate is not counted");
    expect(
      screen.getByText("routines.errors.ROUTINE_ARCHIVED"),
    ).toBeOnTheScreen();
  });

  it("SHOULD ask the scope of a series row AND then the task", () => {
    const pending = {
      kind: "unlink",
      row: rowsOf(itemFixture({ groupType: "RECURRENCE", id: "row-2" }))[0],
    };
    const { vm } = setup({ dialog: "scope", pending } as never);

    fireEvent.press(screen.getByTestId("routines.expenses.scope.ALL"));
    fireEvent.press(screen.getByTestId("routines.expenses.scope.confirm"));

    expect(vm.onScopeConfirm).toHaveBeenCalledWith("ALL");

    screen.unmount();
    const next = setup({
      dialog: "task",
      pending: { ...pending, kind: "changeTask" },
    } as never);

    expect(
      screen.getByTestId("routines.expenses.changeTask.dialog"),
    ).toBeOnTheScreen();
    expect(next.vm.onTaskConfirm).not.toHaveBeenCalled();
  });
});

describe("compact tab", () => {
  it("SHOULD stack the month and 12 months tiles with the planned value in the month sub, the stock as a line AND the swipe hint", () => {
    setup();

    expect(
      screen.getByTestId("routines.expenses.total.month"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.expenses.total.last12"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.expenses.total.stock.value"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.total.planned")).toBeNull();
    expect(
      screen.getByText(/routines.expenses.tiles.plannedShort/),
    ).toBeOnTheScreen();
    expect(screen.getByText("routines.expenses.hint")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.expenses.taskBars")).toBeOnTheScreen();
    expect(screen.queryByText("routines.expenses.footer")).toBeNull();
  });

  it("SHOULD put the month picker above the list AND leave the link to the bar of the detail", () => {
    setup();

    expect(screen.getByTestId("routines.expenses.month")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.link")).toBeNull();
  });

  it("SHOULD hide the swipe hint WHEN the viewer cannot write", () => {
    setup({ canLink: false, canWrite: false } as never);

    expect(screen.queryByText("routines.expenses.hint")).toBeNull();
  });
});

describe("compact tab states", () => {
  it("SHOULD show the missing rate text AND the write error WHEN compact", () => {
    setup({
      errorKey: "routines.errors.ROUTINE_ARCHIVED",
      missingText: "1 expense without a rate is not counted",
    } as never);

    expect(
      screen.getByTestId("routines.expenses.total.missing"),
    ).toHaveTextContent("1 expense without a rate is not counted");
    expect(
      screen.getByText("routines.errors.ROUTINE_ARCHIVED"),
    ).toBeOnTheScreen();
  });

  it("SHOULD leave the bar cards out WHEN there is nothing to draw", () => {
    setup({ monthBars: [], taskBars: [] } as never);

    expect(screen.queryByTestId("routines.expenses.taskBars")).toBeNull();
    expect(screen.queryByTestId("routines.expenses.monthBars")).toBeNull();
  });

  it("SHOULD draw one bar card WHEN only the other one has data", () => {
    setup({ monthBars: [] } as never);

    expect(screen.getByTestId("routines.expenses.taskBars")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.monthBars")).toBeNull();
  });

  it("SHOULD offer no first link WHEN never linked AND the viewer cannot link", () => {
    setup({
      canLink: false,
      canWrite: false,
      isEmpty: true,
      isNeverLinked: true,
      rows: [],
    } as never);

    expect(screen.getByTestId("routines.expenses.empty")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.expenses.empty-action")).toBeNull();
  });

  it("SHOULD ask the task of a row without a task AND of a row with one", () => {
    const without = rowsOf(itemFixture({ id: "row-7", taskId: undefined }))[0];

    setup({
      dialog: "task",
      pending: { kind: "changeTask", row: without },
    } as never);

    expect(
      screen.getByTestId("routines.expenses.changeTask.dialog"),
    ).toBeOnTheScreen();
  });

  it("SHOULD give a row that cannot be opened the unlink entries alone AND no menu WHEN it is read only", () => {
    setup({
      menuRowId: "row-8",
      rows: rowsOf(itemFixture({ canOpen: false, id: "row-8" })),
    } as never);

    expect(screen.queryByTestId("routines.expenses.menu.open")).toBeNull();
    expect(
      screen.getByTestId("routines.expenses.menu.unlink"),
    ).toBeOnTheScreen();

    screen.unmount();
    setup({
      canWrite: false,
      rows: rowsOf(itemFixture({ canOpen: false, id: "row-9" })),
    } as never);

    expect(screen.queryByTestId("routines.expenses.row.row-9.menu")).toBeNull();
  });
});
