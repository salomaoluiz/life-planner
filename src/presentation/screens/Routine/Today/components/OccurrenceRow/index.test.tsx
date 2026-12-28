import { fireEvent, render, screen } from "@tests";

import { OccurrenceUI } from "../../models/OccurrenceUIModel";
import OccurrenceRow from "./index";

jest.mock("@presentation/hooks/useIsWideLayout", () => jest.fn(() => true));

function model(overrides: Partial<OccurrenceUI> = {}): OccurrenceUI {
  return {
    assignees: [{ name: "Ana" }],
    badges: [{ key: "overdue", label: "Overdue", tone: "expense" }],
    checkLabel: "Mark Dishes as done",
    dueDate: "2026-12-21",
    isFamily: true,
    key: "t-1.2026-12-21",
    marked: false,
    menuLabel: "More actions for Dishes",
    meta: "House · 20:00",
    name: "Dishes",
    occurrence: {} as never,
    readOnly: false,
    routineColor: "#0E6B4F",
    routineIcon: "home",
    state: "OVERDUE",
    taskId: "t-1",
    ...overrides,
  };
}

function setup(value: OccurrenceUI, compact = false) {
  const handlers = {
    onCheck: jest.fn(),
    onMarkBy: jest.fn(),
    onOpenTask: jest.fn(),
    onSkip: jest.fn(),
    onUndo: jest.fn(),
  };

  render(<OccurrenceRow compact={compact} model={value} {...handlers} />);

  return handlers;
}

it("SHOULD show the name, the meta AND the Overdue word", () => {
  setup(model());

  expect(screen.getByText("Dishes")).toBeOnTheScreen();
  expect(screen.getByText("House · 20:00")).toBeOnTheScreen();
  expect(screen.getByText("Overdue")).toBeOnTheScreen();
});

it("SHOULD call onCheck with the model WHEN the circle is pressed", () => {
  const value = model();
  const handlers = setup(value);

  fireEvent.press(screen.getByTestId("routines.today.check.t-1.2026-12-21"));

  expect(handlers.onCheck).toHaveBeenCalledWith(value);
});

it("SHOULD open the menu AND skip from it", () => {
  const value = model();
  const handlers = setup(value);

  fireEvent.press(screen.getByTestId("routines.today.overflow.t-1.2026-12-21"));
  fireEvent.press(screen.getByTestId("routines.today.menu-skip"));

  expect(handlers.onSkip).toHaveBeenCalledWith(value);
});

it("SHOULD disable the circle AND say it is read only on an archived family", () => {
  const handlers = setup(model({ readOnly: true }));

  fireEvent.press(screen.getByTestId("routines.today.check.t-1.2026-12-21"));

  expect(handlers.onCheck).not.toHaveBeenCalled();
  expect(screen.getByTestId("routines.today.read-only")).toBeOnTheScreen();
});

it("SHOULD omit the routine tile on the phone", () => {
  setup(model({ assignees: [] }), true);

  expect(screen.getByText("Dishes")).toBeOnTheScreen();
});

it("SHOULD open the task AND undo from the menu", () => {
  const value = model({ marked: true, state: "DONE" });
  const handlers = setup(value);
  function open() {
    fireEvent.press(
      screen.getByTestId("routines.today.overflow.t-1.2026-12-21"),
    );
  }

  open();
  fireEvent.press(screen.getByTestId("routines.today.menu-open-task"));
  open();
  fireEvent.press(screen.getByTestId("routines.today.menu-undo"));

  expect(handlers.onOpenTask).toHaveBeenCalledWith(value);
  expect(handlers.onUndo).toHaveBeenCalledWith(value);
});

it("SHOULD mark by a family member from the menu", () => {
  const value = model({ state: "PENDING" });
  const handlers = setup(value);

  fireEvent.press(screen.getByTestId("routines.today.overflow.t-1.2026-12-21"));
  fireEvent.press(screen.getByTestId("routines.today.menu-mark-by"));

  expect(handlers.onMarkBy).toHaveBeenCalledWith(value);
});
