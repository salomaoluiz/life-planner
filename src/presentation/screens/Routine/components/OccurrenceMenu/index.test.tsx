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
    occurrence: { mark: null, task: { frequencyKind: "INTERVAL" } } as never,
    readOnly: false,
    ...overrides,
  } as OccurrenceUI;
}

function setup(value: OccurrenceUI) {
  const handlers = {
    onCancelRequest: jest.fn(),
    onChange: jest.fn(),
    onClose: jest.fn(),
    onMarkBy: jest.fn(),
    onOpenTask: jest.fn(),
    onPass: jest.fn(),
    onSkip: jest.fn(),
    onSwap: jest.fn(),
    onUndo: jest.fn(),
  };

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      meId="u-1"
      model={value}
      today="2026-12-21"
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

it("SHOULD put the request items first AND call them (spec 177)", () => {
  const handlers = setup(
    model({
      dueDate: "2026-12-21",
      occurrence: {
        canRequest: true,
        dueDate: "2026-12-21",
        mark: null,
        ownerUserId: "u-1",
        request: null,
        task: { frequencyKind: "INTERVAL" },
      } as never,
      taskId: "t-1",
    }),
  );

  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.menu.pass"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.menu.swap"),
  ).toBeOnTheScreen();
  fireEvent.press(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.menu.change"),
  );
  expect(handlers.onChange).toHaveBeenCalledTimes(1);
});

it("SHOULD leave Skip out WHEN hideSkip AND offer a first Mark done entry (spec 179)", () => {
  const onMarkDone = jest.fn();

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      hideSkip
      meId="u-1"
      model={model()}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onClose={jest.fn()}
      onMarkBy={jest.fn()}
      onMarkDone={{
        label: "Mark done",
        onPress: onMarkDone,
        testID: "mark-done",
      }}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      today="2026-12-21"
      visible
    />,
  );

  expect(screen.queryByTestId("routines.today.menu-skip")).toBeNull();

  fireEvent.press(screen.getByTestId("mark-done"));

  expect(onMarkDone).toHaveBeenCalledTimes(1);
});

it("SHOULD offer View task history after Open task WHEN the handler is given (spec 182)", () => {
  const onViewHistory = jest.fn();
  const handlers = {
    onCancelRequest: jest.fn(),
    onChange: jest.fn(),
    onClose: jest.fn(),
    onMarkBy: jest.fn(),
    onOpenTask: jest.fn(),
    onPass: jest.fn(),
    onSkip: jest.fn(),
    onSwap: jest.fn(),
    onUndo: jest.fn(),
  };

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      meId="u-1"
      model={model({ readOnly: true })}
      onViewHistory={onViewHistory}
      today="2026-12-21"
      visible
      {...handlers}
    />,
  );

  fireEvent.press(screen.getByTestId("routines.occurrenceMenu.history"));

  expect(handlers.onClose).toHaveBeenCalled();
  expect(onViewHistory).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT offer the history entry WITHOUT the handler", () => {
  setup(model());

  expect(screen.queryByTestId("routines.occurrenceMenu.history")).toBeNull();
});

it("SHOULD offer Mark done with a note on an open row WHEN the handler is given AND call it (spec 185)", () => {
  const onMarkDoneWithNote = jest.fn();
  const onClose = jest.fn();

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      meId="u-1"
      model={model()}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onClose={onClose}
      onMarkBy={jest.fn()}
      onMarkDoneWithNote={onMarkDoneWithNote}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      today="2026-12-21"
      visible
    />,
  );

  fireEvent.press(screen.getByTestId("routines.occurrenceMenu.markNote"));

  expect(onClose).toHaveBeenCalled();
  expect(onMarkDoneWithNote).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT offer Mark done with a note WITHOUT the handler, on a marked row OR on a read-only one", () => {
  setup(model());
  expect(screen.queryByTestId("routines.occurrenceMenu.markNote")).toBeNull();
  screen.unmount();

  const base = {
    anchor: <Text>anchor</Text>,
    meId: "u-1",
    onCancelRequest: jest.fn(),
    onChange: jest.fn(),
    onClose: jest.fn(),
    onMarkBy: jest.fn(),
    onMarkDoneWithNote: jest.fn(),
    onOpenTask: jest.fn(),
    onPass: jest.fn(),
    onSkip: jest.fn(),
    onSwap: jest.fn(),
    onUndo: jest.fn(),
    today: "2026-12-21",
    visible: true,
  };
  const marked = render(
    <OccurrenceMenu {...base} model={model({ marked: true })} />,
  );

  expect(screen.queryByTestId("routines.occurrenceMenu.markNote")).toBeNull();
  marked.unmount();

  render(<OccurrenceMenu {...base} model={model({ readOnly: true })} />);

  expect(screen.queryByTestId("routines.occurrenceMenu.markNote")).toBeNull();
});

it("SHOULD offer Comments WHEN the screen wires it AND call it (spec 190)", () => {
  const onComments = jest.fn();

  render(
    <OccurrenceMenu
      anchor={<Text>anchor</Text>}
      meId="u-1"
      model={model()}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onClose={jest.fn()}
      onComments={onComments}
      onMarkBy={jest.fn()}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      today="2026-12-21"
      visible
    />,
  );

  fireEvent.press(screen.getByTestId("routines.today.menu-comments"));

  expect(onComments).toHaveBeenCalledTimes(1);
});

it("SHOULD not list Comments WHEN the screen does not wire it (spec 190)", () => {
  setup(model());

  expect(screen.queryByTestId("routines.today.menu-comments")).toBeNull();
});
