import { fireEvent, render, screen } from "@tests";

import { GoalRowUI } from "@screens/Routine/models/GoalUIModel";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import HabitProgressRow from "./index";

const ids = routineTestIds.today;

function goal(overrides: Partial<GoalRowUI> = {}): GoalRowUI {
  return {
    addLabel: "Log 1 more glass",
    chips: [1, 2, 3, 5],
    done: false,
    hasEntries: true,
    meta: "Health · last at 13:05",
    partial: false,
    pct: 63,
    progress: "5 of 8 glasses",
    step: 1,
    stepLabel: "+1",
    tone: "accent",
    unit: "glasses",
    ...overrides,
  };
}

function model(
  goalUI: GoalRowUI,
  overrides: Partial<OccurrenceUI> = {},
): OccurrenceUI {
  return {
    dueDate: "2026-12-24",
    goal: goalUI,
    name: "Water",
    readOnly: false,
    state: "PENDING",
    taskId: "t-1",
    ...overrides,
  } as OccurrenceUI;
}

function setup(value: OccurrenceUI, compact = false) {
  const handlers = { onAdd: jest.fn(), onOther: jest.fn(), onUndo: jest.fn() };

  render(<HabitProgressRow compact={compact} model={value} {...handlers} />);

  return handlers;
}

describe("HabitProgressRow (web)", () => {
  it("SHOULD show the progress as text, the percent AND the meta", () => {
    setup(model(goal()));

    expect(
      screen.getByTestId(ids.goalProgress("t-1", "2026-12-24")),
    ).toHaveTextContent("5 of 8 glasses");
    expect(
      screen.getByText("63%", { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Health · last at 13:05")).toBeOnTheScreen();
  });

  it("SHOULD log the step, open the entries AND undo", () => {
    const handlers = setup(model(goal()));

    fireEvent.press(screen.getByTestId(ids.goalAdd("t-1")));
    fireEvent.press(screen.getByTestId(ids.goalOther("t-1")));
    fireEvent.press(screen.getByTestId(ids.goalUndo("t-1")));

    expect(handlers.onAdd).toHaveBeenCalledTimes(1);
    expect(handlers.onOther).toHaveBeenCalledTimes(1);
    expect(handlers.onUndo).toHaveBeenCalledTimes(1);
  });

  it("SHOULD disable Undo without entries", () => {
    const handlers = setup(model(goal({ hasEntries: false })));

    fireEvent.press(screen.getByTestId(ids.goalUndo("t-1")));

    expect(handlers.onUndo).not.toHaveBeenCalled();
  });

  it("SHOULD block every button on a read-only family", () => {
    const handlers = setup(model(goal(), { readOnly: true }));

    fireEvent.press(screen.getByTestId(ids.goalAdd("t-1")));

    expect(handlers.onAdd).not.toHaveBeenCalled();
  });

  it("SHOULD show the done text", () => {
    setup(
      model(
        goal({
          done: true,
          pct: 100,
          progress: "8 of 8 glasses · done",
          tone: "income",
        }),
      ),
    );

    expect(screen.getByText("8 of 8 glasses · done")).toBeOnTheScreen();
  });
});

describe("HabitProgressRow (phone)", () => {
  it("SHOULD open the sheet from the name AND log the step from the button", () => {
    const handlers = setup(model(goal()), true);

    fireEvent.press(screen.getByTestId(ids.goalOther("t-1")));
    fireEvent.press(screen.getByTestId(ids.goalAdd("t-1")));

    expect(handlers.onOther).toHaveBeenCalledTimes(1);
    expect(handlers.onAdd).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(ids.goalUndo("t-1"))).toBeNull();
  });
});

it("SHOULD draw nothing for a row without a goal", () => {
  render(
    <HabitProgressRow
      compact={false}
      model={{ ...model(goal()), goal: undefined }}
      onAdd={jest.fn()}
      onOther={jest.fn()}
      onUndo={jest.fn()}
    />,
  );

  expect(screen.queryByTestId(ids.goalRow("t-1"))).toBeNull();
});
