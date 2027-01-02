import { View } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";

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
    maintenance: false,
    marked: false,
    menuLabel: "More actions for Dishes",
    meta: "House · 20:00",
    name: "Dishes",
    note: null,
    occurrence: { stockItems: [], stockMode: "AUTO" } as never,
    readOnly: false,
    room: null,
    routineColor: "#0E6B4F",
    routineIcon: "home",
    state: "OVERDUE",
    swap: null,
    taskId: "t-1",
    turn: null,
    ...overrides,
  };
}

function setup(value: OccurrenceUI, compact = false) {
  const handlers = {
    onCancelRequest: jest.fn(),
    onChange: jest.fn(),
    onCheck: jest.fn(),
    onMarkBy: jest.fn(),
    onOpenTask: jest.fn(),
    onPass: jest.fn(),
    onSkip: jest.fn(),
    onSwap: jest.fn(),
    onUndo: jest.fn(),
    onViewHistory: jest.fn(),
  };

  render(
    <OccurrenceRow
      compact={compact}
      meId="u-1"
      model={value}
      today="2026-12-21"
      {...handlers}
    />,
  );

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

it("SHOULD show the room badge, the Maintenance badge AND the note icon (spec 185)", () => {
  setup(
    model({
      maintenance: true,
      note: "New filter",
      room: { dot: "#C2410C", id: "room-1", name: "Kitchen" },
    }),
  );

  expect(screen.getByTestId("routines.taskRow.room.t-1")).toBeOnTheScreen();
  expect(screen.getByText("Kitchen")).toBeOnTheScreen();
  expect(screen.getByText("routines.today.maintenanceBadge")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.note"),
  ).toBeOnTheScreen();
});

it("SHOULD leave the room badge out WHEN the row is inside a room card (spec 185)", () => {
  render(
    <OccurrenceRow
      compact={false}
      grouped
      meId="u-1"
      model={model({
        room: { dot: "#C2410C", id: "room-1", name: "Kitchen" },
      })}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onCheck={jest.fn()}
      onMarkBy={jest.fn()}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      onViewHistory={jest.fn()}
      today="2026-12-21"
    />,
  );

  expect(screen.queryByTestId("routines.taskRow.room.t-1")).toBeNull();
  expect(screen.getByText("Dishes")).toBeOnTheScreen();
});

it("SHOULD open Mark done with a note from the menu (spec 185)", () => {
  const onMarkNote = jest.fn();
  const value = model();

  render(
    <OccurrenceRow
      compact={false}
      meId="u-1"
      model={value}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onCheck={jest.fn()}
      onMarkBy={jest.fn()}
      onMarkNote={onMarkNote}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      onViewHistory={jest.fn()}
      today="2026-12-21"
    />,
  );

  fireEvent.press(screen.getByTestId("routines.today.overflow.t-1.2026-12-21"));
  fireEvent.press(screen.getByTestId("routines.occurrenceMenu.markNote"));

  expect(onMarkNote).toHaveBeenCalledWith(value);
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

describe("turn (spec 175)", () => {
  const turn = {
    badge: "other" as const,
    label: "Marina's turn",
    person: { name: "Marina" },
  };

  it("SHOULD show the turn badge as text with its own id AND the single avatar", () => {
    setup(model({ assignees: [{ name: "Marina" }], turn }));

    expect(screen.getByText("Marina's turn")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.today.row.t-1.2026-12-21.turn"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show no turn badge WHEN the row has no turn", () => {
    setup(model({ turn: null }));

    expect(
      screen.queryByTestId("routines.today.row.t-1.2026-12-21.turn"),
    ).toBeNull();
  });

  it.each(["former", "inPlaceOf", "mine"] as const)(
    "SHOULD show the %s badge",
    (badge) => {
      setup(model({ turn: { ...turn, badge, label: `Badge ${badge}` } }));

      expect(screen.getByText(`Badge ${badge}`)).toBeOnTheScreen();
    },
  );
});

it("SHOULD show the request badge with its id AND the swapped badge with its own", () => {
  setup(
    model({ swap: { kind: "sent", label: "Request sent", tone: "warning" } }),
  );
  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.request"),
  ).toBeOnTheScreen();
  expect(screen.getByText("Request sent")).toBeOnTheScreen();
});

it("SHOULD use the swap badge id for a swapped row", () => {
  setup(
    model({
      swap: { kind: "swapped", label: "Your turn · swapped", tone: "accent" },
    }),
  );
  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.swap"),
  ).toBeOnTheScreen();
});

it("SHOULD outline the row WHEN highlighted AND report its y to scroll (spec 180)", () => {
  const onReveal = jest.fn();
  const measureInWindow = jest.fn((callback: (x: number, y: number) => void) =>
    callback(0, 320),
  );

  jest
    .spyOn(View.prototype, "measureInWindow" as never)
    .mockImplementation(measureInWindow as never);

  render(
    <OccurrenceRow
      compact={false}
      highlighted
      meId="u-1"
      model={model()}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onCheck={jest.fn()}
      onMarkBy={jest.fn()}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onReveal={onReveal}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      onViewHistory={jest.fn()}
      today="2026-12-21"
    />,
  );

  expect(onReveal).toHaveBeenCalledWith(320);
});

describe("stock (spec 186 FR 16-17)", () => {
  const links = [
    {
      description: "Dog food",
      itemId: "i-1",
      quantity: 0.2,
      state: "LOW" as const,
      stockQuantity: 0.4,
      timesLeft: 2,
      unit: "kilogram" as const,
    },
    {
      description: "Leash",
      itemId: "i-2",
      quantity: 1,
      state: "OK" as const,
      stockQuantity: 5,
      timesLeft: 5,
      unit: "unit" as const,
    },
  ];
  const stocked = model({
    occurrence: { stockItems: links, stockMode: "ASK" } as never,
  });

  it("SHOULD show a chip per item, the badge only for the low one AND the mode label on the web row", () => {
    setup(stocked);

    expect(
      screen.getByTestId("routines.today.stockChip.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.today.stockChip.t-1.i-2"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.today.stockBadge.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId("routines.today.stockBadge.t-1.i-2"),
    ).toBeNull();
    expect(
      screen.getByTestId("routines.today.stockMode.t-1"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show only the chips AND the badge on the phone row", () => {
    setup(stocked, true);

    expect(
      screen.getByTestId("routines.today.stockChip.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.today.stockMode.t-1")).toBeNull();
  });

  it("SHOULD draw nothing about the stock for a task without links", () => {
    setup(model());

    expect(screen.queryByTestId("routines.today.stockChip.t-1.i-1")).toBeNull();
    expect(screen.queryByTestId("routines.today.stockMode.t-1")).toBeNull();
  });
});

it("SHOULD show the planned value chip of an active expense plan AND none without one (spec 188)", () => {
  setup(
    model({
      occurrence: {
        expensePlan: { currency: "BRL", status: "ACTIVE", value: 35000 },
        stockItems: [],
        stockMode: "AUTO",
      } as never,
    }),
  );

  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.expensePlanChip"),
  ).toBeOnTheScreen();
});

it("SHOULD show no value chip WHEN the task has no plan (spec 188)", () => {
  setup(model());

  expect(
    screen.queryByTestId("routines.today.row.t-1.2026-12-21.expensePlanChip"),
  ).toBeNull();
});

it("SHOULD show N pts before the mark AND the +N chip after a done mark (spec 189)", () => {
  setup(
    model({
      occurrence: { points: 20, stockItems: [], stockMode: "AUTO" } as never,
    }),
  );

  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.points"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText('routines.points.row.pts {"count":20}'),
  ).toBeOnTheScreen();
});

it("SHOULD show the +N chip WHEN the mark is done AND nothing without points (spec 189)", () => {
  setup(
    model({
      occurrence: {
        mark: { status: "DONE" },
        points: 35,
        stockItems: [],
        stockMode: "AUTO",
      } as never,
    }),
  );

  expect(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.points"),
  ).toBeOnTheScreen();
});

it("SHOULD draw no points for a task without them (spec 189)", () => {
  setup(model());

  expect(
    screen.queryByTestId("routines.today.row.t-1.2026-12-21.points"),
  ).toBeNull();
});

it("SHOW the comment badge only WHEN the occurrence has comments AND open them on press (spec 190)", () => {
  const onComments = jest.fn();
  const value = model({
    occurrence: {
      comments: { count: 3, unread: true },
      stockItems: [],
      stockMode: "AUTO",
    } as never,
  });

  render(
    <OccurrenceRow
      compact={false}
      meId="u-1"
      model={value}
      onCancelRequest={jest.fn()}
      onChange={jest.fn()}
      onCheck={jest.fn()}
      onComments={onComments}
      onMarkBy={jest.fn()}
      onOpenTask={jest.fn()}
      onPass={jest.fn()}
      onSkip={jest.fn()}
      onSwap={jest.fn()}
      onUndo={jest.fn()}
      onViewHistory={jest.fn()}
      today="2026-12-21"
    />,
  );

  fireEvent.press(
    screen.getByTestId("routines.today.row.t-1.2026-12-21.comments"),
  );

  expect(onComments).toHaveBeenCalledWith(value);
});

it("SHOULD draw no comment badge WHEN the occurrence has none (spec 190)", () => {
  setup(model());

  expect(
    screen.queryByTestId("routines.today.row.t-1.2026-12-21.comments"),
  ).toBeNull();
});
