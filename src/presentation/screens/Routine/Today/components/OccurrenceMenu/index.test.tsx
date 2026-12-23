import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { OccurrenceUI } from "../../models/OccurrenceUIModel";
import OccurrenceMenu from "./index";

jest.mock("@presentation/hooks/useIsWideLayout", () => jest.fn(() => true));

function model(overrides: Partial<OccurrenceUI> = {}): OccurrenceUI {
  return {
    isFamily: true,
    marked: false,
    name: "Dishes",
    readOnly: false,
    ...overrides,
  } as OccurrenceUI;
}

function setup(value: OccurrenceUI) {
  const handlers = {
    onClose: jest.fn(),
    onMarkBy: jest.fn(),
    onOpenTask: jest.fn(),
    onSkip: jest.fn(),
    onUndo: jest.fn(),
  };

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      model={value}
      visible
      {...handlers}
    />,
  );

  return handlers;
}

it("SHOULD offer skip, mark by AND open task on an open family row", () => {
  const handlers = setup(model());

  expect(screen.queryByTestId("routines.today.menu-undo")).toBeNull();

  fireEvent.press(screen.getByTestId("routines.today.menu-skip"));
  fireEvent.press(screen.getByTestId("routines.today.menu-mark-by"));
  fireEvent.press(screen.getByTestId("routines.today.menu-open-task"));

  expect(handlers.onSkip).toHaveBeenCalledTimes(1);
  expect(handlers.onMarkBy).toHaveBeenCalledTimes(1);
  expect(handlers.onOpenTask).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT offer mark by on a personal routine", () => {
  setup(model({ isFamily: false }));

  expect(screen.queryByTestId("routines.today.menu-mark-by")).toBeNull();
  expect(screen.getByTestId("routines.today.menu-skip")).toBeOnTheScreen();
});

it("SHOULD offer undo AND open task on a marked row", () => {
  const handlers = setup(model({ marked: true }));

  expect(screen.queryByTestId("routines.today.menu-skip")).toBeNull();

  fireEvent.press(screen.getByTestId("routines.today.menu-undo"));

  expect(handlers.onUndo).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("routines.today.menu-open-task")).toBeOnTheScreen();
});

it("SHOULD offer only open task WHEN the family is read-only", () => {
  setup(model({ marked: true, readOnly: true }));

  expect(screen.queryByTestId("routines.today.menu-undo")).toBeNull();
  expect(screen.queryByTestId("routines.today.menu-skip")).toBeNull();
  expect(screen.getByTestId("routines.today.menu-open-task")).toBeOnTheScreen();
});
