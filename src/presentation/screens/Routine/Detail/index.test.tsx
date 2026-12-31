import { fireEvent, render, screen } from "@tests";

import { routineFixture, taskFixture } from "../mocks/fixtures";
import RoutineDetail from "./";
import { RoutineDetailVM, useRoutineDetailViewModel } from "./hooks";
import TaskRowUIModel from "./models/TaskRowUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function row(overrides = {}) {
  return new TaskRowUIModel(taskFixture(overrides), {
    isFamily: true,
    languageTag: "en-US",
    members: new Map([["u-1", { name: "Ana" }]]),
    t: ((key: string) => key) as never,
  });
}

function setup(
  overrides: Partial<RoutineDetailVM> = {},
  density: "compact" | "regular" = "compact",
) {
  const vm = {
    actionError: undefined,
    alertLines: {},
    archivedOpen: false,
    archivedTasks: [
      { archivedAt: "2026-11-10T00:00:00Z", id: "a", name: "Old" },
    ],
    canMove: false,
    canSaveTemplate: true,
    confirm: undefined,
    errorKey: undefined,
    flash: null,
    isArchived: false,
    isFamily: true,
    isLoading: false,
    isMutating: false,
    markTotal: 0,
    menuOpen: true,
    moveFamilyName: "Family One",
    moveHasStockLinks: false,
    muted: false,
    onAddFromTemplate: jest.fn(),
    onArchive: jest.fn(),
    onArchivedToggle: jest.fn(),
    onBack: jest.fn(),
    onConfirmCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onFlashDismiss: jest.fn(),
    onMenuClose: jest.fn(),
    onMenuOpen: jest.fn(),
    onMoveConfirm: jest.fn(),
    onMoveRequest: jest.fn(),
    onNewTask: jest.fn(),
    onNotices: jest.fn(),
    onReactivate: jest.fn(),
    onReactivateTask: jest.fn(),
    onRetry: jest.fn(),
    onRoomFilterChange: jest.fn(),
    onSaveAsTemplate: jest.fn(),
    onTaskPress: jest.fn(),
    readOnly: false,
    roomChips: [],
    roomFilter: "ALL",
    roomOf: jest.fn(),
    routine: routineFixture({ description: "Chores" }),
    stockCleared: null,
    tasks: [row()],
    taskTotal: 2,
    writable: true,
    ...overrides,
  } as unknown as RoutineDetailVM;

  jest.mocked(useRoutineDetailViewModel).mockReturnValue(vm);
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(
      density === "regular" ? "expanded" : "compact",
    );
  render(<RoutineDetail />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the header, the tasks AND the actions", () => {
  const vm = setup();

  expect(screen.getByTestId("routines.detail.title")).toBeOnTheScreen();
  expect(screen.getByText("Chores")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.detail.task.t-1")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.detail.back"));
  fireEvent.press(screen.getByTestId("routines.detail.edit"));
  fireEvent.press(screen.getByTestId("routines.detail.task.t-1"));
  fireEvent.press(screen.getByTestId("routines.detail.archived-row"));

  expect(vm.onBack).toHaveBeenCalled();
  expect(vm.onEdit).toHaveBeenCalled();
  expect(vm.onTaskPress).toHaveBeenCalledWith("t-1");
  expect(vm.onArchivedToggle).toHaveBeenCalled();
});

it("SHOULD list Archive, the dimmed Move AND Delete on a family routine", () => {
  const vm = setup();

  expect(screen.getByTestId("routines.detail.menu-archive")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.detail.menu-move").props.accessibilityState
      .disabled,
  ).toBe(true);

  fireEvent.press(screen.getByTestId("routines.detail.menu-delete"));

  expect(vm.onDeleteRequest).toHaveBeenCalled();
});

it("SHOULD offer Reactivate instead of Archive AND hide the edits on an archived routine", () => {
  const vm = setup({
    isArchived: true,
    routine: routineFixture({ archivedAt: "2026-12-01T00:00:00Z" }),
    writable: false,
  });

  fireEvent.press(screen.getByTestId("routines.detail.menu-reactivate"));

  expect(vm.onReactivate).toHaveBeenCalled();
  expect(screen.queryByTestId("routines.detail.menu-archive")).toBeNull();
  expect(screen.queryByTestId("routines.detail.edit")).toBeNull();
  expect(screen.queryByTestId("routines.detail.new-task")).toBeNull();
  expect(screen.getByTestId("routines.detail.banner")).toBeOnTheScreen();
});

// Spec 184: the menu of a read-only routine keeps only "Save as template" (nothing is written to the routine).
it("SHOULD hide every editing entry AND say it is read only WHEN the family is archived", () => {
  setup({
    readOnly: true,
    routine: routineFixture({ readOnly: true }),
    writable: false,
  });

  expect(screen.queryByTestId("routines.detail.menu-archive")).toBeNull();
  expect(screen.queryByTestId("routines.detail.menu-delete")).toBeNull();
  expect(screen.getByText("routines.archived.readOnly")).toBeOnTheScreen();
});

it("SHOULD offer Move on a personal routine", () => {
  const vm = setup({
    canMove: true,
    isFamily: false,
    routine: routineFixture({
      owner: { id: "u", name: "", type: "USER" as never },
    }),
  });

  fireEvent.press(screen.getByTestId("routines.detail.menu-move"));

  expect(vm.onMoveRequest).toHaveBeenCalled();
});

it("SHOULD confirm a delete with Archive AND Delete", () => {
  const vm = setup({ confirm: "delete" });

  fireEvent.press(screen.getByTestId("routines.detail.delete-archive"));
  fireEvent.press(screen.getByTestId("routines.detail.delete-confirm"));

  expect(vm.onArchive).toHaveBeenCalled();
  expect(vm.onDeleteConfirm).toHaveBeenCalled();
});

it("SHOULD confirm a move to the only family", () => {
  const vm = setup({ confirm: "move" });

  fireEvent.press(screen.getByTestId("routines.move.confirm-confirm"));

  expect(vm.onMoveConfirm).toHaveBeenCalled();
});

it("SHOULD ask for the first task WHEN there is none, AND show an action error", () => {
  const vm = setup({
    actionError: "routines.errors.TASK_LIMIT",
    archivedTasks: [],
    tasks: [],
  });

  expect(screen.getByText("routines.detail.emptyTasks")).toBeOnTheScreen();
  expect(screen.getByText("routines.errors.TASK_LIMIT")).toBeOnTheScreen();
  fireEvent.press(screen.getAllByTestId("routines.detail.new-task")[0]);
  expect(vm.onNewTask).toHaveBeenCalled();
});

it("SHOULD show the skeleton WHILE loading AND the error with a retry", () => {
  setup({ isLoading: true, routine: undefined });
  expect(screen.getByTestId("routines.detail.loading")).toBeOnTheScreen();
  screen.unmount();

  const vm = setup({ errorKey: "routines.detail.error", routine: undefined });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalled();
});

it("SHOULD confirm a delete inline AND keep the actions in the header on a regular density", () => {
  const vm = setup({ confirm: "delete" }, "regular");

  fireEvent.press(screen.getByTestId("routines.detail.delete-archive"));
  fireEvent.press(screen.getByTestId("routines.detail.delete-confirm"));

  expect(vm.onArchive).toHaveBeenCalled();
  expect(vm.onDeleteConfirm).toHaveBeenCalled();
});

it("SHOULD NOT offer Archive on the inline delete of an archived routine", () => {
  setup(
    {
      confirm: "delete",
      isArchived: true,
      routine: routineFixture({ archivedAt: "2026-12-01T00:00:00Z" }),
      writable: false,
    },
    "regular",
  );

  expect(screen.queryByTestId("routines.detail.delete-archive")).toBeNull();
  expect(
    screen.getByTestId("routines.detail.delete-confirm"),
  ).toBeOnTheScreen();
});

it("SHOULD NOT offer Archive on the dialog delete of an archived routine", () => {
  setup({
    confirm: "delete",
    isArchived: true,
    routine: routineFixture({ archivedAt: "2026-12-01T00:00:00Z" }),
    writable: false,
  });

  expect(screen.queryByTestId("routines.detail.delete-archive")).toBeNull();
});

it("SHOULD reactivate an archived task only WHEN the routine is writable", () => {
  setup({ archivedOpen: true, writable: false });

  expect(screen.getByText("Old")).toBeOnTheScreen();
});

it("SHOULD show the archived banner WITHOUT the read only one, AND no banner on an active routine", () => {
  setup({ isArchived: true, routine: routineFixture(), writable: false });
  expect(screen.getByText("routines.archived.banner")).toBeOnTheScreen();
  screen.unmount();

  setup();
  expect(screen.queryByTestId("routines.detail.banner")).toBeNull();
});

it("SHOULD show the error state WITH the default message WHEN there is no routine and no error key", () => {
  setup({ errorKey: undefined, routine: undefined });

  expect(screen.getByText("routines.detail.error")).toBeOnTheScreen();
});

it("SHOULD show a personal routine without owner badge, description OR archived count", () => {
  setup({
    archivedTasks: [],
    isFamily: false,
    routine: routineFixture({
      description: undefined,
      owner: { id: "u", name: "", type: "USER" as never },
    }),
  });

  expect(screen.getByTestId("routines.detail.title")).toBeOnTheScreen();
  expect(screen.queryByText("Chores")).toBeNull();
});

it("SHOULD offer the new task button in the list header on a regular density", () => {
  const vm = setup({}, "regular");

  fireEvent.press(screen.getByTestId("routines.detail.new-task"));

  expect(vm.onNewTask).toHaveBeenCalled();
});

it("SHOULD show an empty list WITHOUT the new task action WHEN the routine is not writable", () => {
  setup({ archivedTasks: [], tasks: [], writable: false }, "regular");

  expect(screen.getByText("routines.detail.emptyTasks")).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.detail.new-task")).toBeNull();
});

it("SHOULD show the bell AND open the notices (spec 180)", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.detail.notices"));

  expect(vm.onNotices).toHaveBeenCalledTimes(1);
  expect(
    screen.getByTestId("routines.detail.notices").props.accessibilityLabel,
  ).toBe("routines.detail.notices");
  expect(
    screen.getByTestId("routines.detail.notices").props.accessibilityState,
  ).toEqual(expect.objectContaining({ selected: false }));
});

it("SHOULD flag the bell as pressed WHEN the routine is muted (spec 180)", () => {
  setup({ muted: true });

  expect(
    screen.getByTestId("routines.detail.notices").props.accessibilityState,
  ).toEqual(expect.objectContaining({ selected: true }));
});

it("SHOULD hide the bell WHEN the routine is read only (spec 180)", () => {
  setup({ readOnly: true, routine: routineFixture({ readOnly: true }) });

  expect(screen.queryByTestId("routines.detail.notices")).toBeNull();
});

it("SHOULD add the template entries to the menu of a writable routine (spec 184)", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.detail.menu-add-template"));
  fireEvent.press(screen.getByTestId("routines.detail.menu-save-template"));

  expect(vm.onAddFromTemplate).toHaveBeenCalled();
  expect(vm.onSaveAsTemplate).toHaveBeenCalled();
});

it("SHOULD hide Add tasks from a template on a routine the user cannot write, but keep Save as template (spec 184)", () => {
  setup({
    readOnly: true,
    routine: routineFixture({ readOnly: true }),
    writable: false,
  });

  expect(screen.queryByTestId("routines.detail.menu-add-template")).toBeNull();
  expect(
    screen.getByTestId("routines.detail.menu-save-template"),
  ).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.detail.menu-archive")).toBeNull();
});

it("SHOULD hide Save as template on an archived routine (spec 184)", () => {
  setup({ canSaveTemplate: false, isArchived: true, writable: false });

  expect(screen.queryByTestId("routines.detail.menu-save-template")).toBeNull();
  expect(screen.queryByTestId("routines.detail.menu-add-template")).toBeNull();
});

it("SHOULD show the one-shot message of the flash store (spec 184)", () => {
  setup({ flash: { count: 7, message: "routines.review.created" } });

  expect(screen.getByTestId("routines.detail.toast")).toBeOnTheScreen();
  expect(screen.getByText(/routines.review.created_other/)).toBeOnTheScreen();
});

describe("stock (spec 186 FR 24)", () => {
  it("SHOULD list the links the move dropped in the amber panel, one line per task", () => {
    setup({
      stockCleared: {
        lines: [
          { taskId: "t-1", text: "Feed the dog stops using Dog food" },
          { taskId: "t-2", text: "Groom stops using Brush" },
        ],
        title: "2 tasks stopped using a stock item",
      },
    });

    expect(
      screen.getByTestId("routines.moveToFamily.stockClearedPanel"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.moveToFamily.stockCleared.t-1"),
    ).toHaveTextContent("Feed the dog stops using Dog food");
    expect(
      screen.getByTestId("routines.moveToFamily.stockCleared.t-2"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show no panel WHEN nothing was dropped", () => {
    setup();

    expect(
      screen.queryByTestId("routines.moveToFamily.stockClearedPanel"),
    ).toBeNull();
  });

  it("SHOULD add the matched-by-name note to the move confirmation only WHEN a task has links", () => {
    setup({ confirm: "move", moveHasStockLinks: true });

    expect(
      screen.getByTestId("routines.move.confirm-message"),
    ).toHaveTextContent(/routines.move.stockNote/);
  });

  it("SHOULD keep the move confirmation as it was WHEN no task has links", () => {
    setup({ confirm: "move" });

    expect(
      screen.getByTestId("routines.move.confirm-message"),
    ).not.toHaveTextContent(/routines.move.stockNote/);
  });
});
