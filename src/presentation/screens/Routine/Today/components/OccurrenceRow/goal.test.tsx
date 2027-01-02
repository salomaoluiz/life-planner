import { fireEvent, render, screen } from "@tests";

import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import OccurrenceRow from "./index";

jest.mock("@presentation/hooks/useIsWideLayout", () => jest.fn(() => true));

const ids = routineTestIds.today;
const goalModel = {
  assignees: [],
  badges: [],
  checkLabel: "Mark Water as done",
  dueDate: "2026-12-24",
  goal: {
    addLabel: "Log 1 more glass",
    chips: [1],
    done: false,
    hasEntries: true,
    meta: "Health",
    partial: false,
    pct: 50,
    progress: "4 of 8 glasses",
    step: 1,
    stepLabel: "+1",
    tone: "accent",
    unit: "glasses",
  },
  isFamily: false,
  key: "t-1.2026-12-24",
  maintenance: false,
  marked: false,
  menuLabel: "More actions for Water",
  meta: "Health",
  name: "Water",
  note: null,
  occurrence: { stockItems: [], stockMode: "AUTO" },
  readOnly: false,
  room: null,
  routineColor: "#0E6B4F",
  routineIcon: "home",
  state: "PENDING",
  swap: null,
  taskId: "t-1",
  turn: null,
} as unknown as OccurrenceUI;

function setup(model = goalModel) {
  const handlers = {
    onGoalAdd: jest.fn(),
    onGoalOther: jest.fn(),
    onGoalUndo: jest.fn(),
  };

  render(
    <OccurrenceRow
      compact={false}
      meId="u-1"
      model={model}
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
      today="2026-12-24"
      {...handlers}
    />,
  );

  return handlers;
}

it("SHOULD draw the habit row in place of the circle AND log from it", () => {
  const handlers = setup();

  expect(screen.queryByTestId(ids.check("t-1", "2026-12-24"))).toBeNull();

  fireEvent.press(screen.getByTestId(ids.goalAdd("t-1")));

  expect(handlers.onGoalAdd).toHaveBeenCalledWith(goalModel);
});

it("SHOULD offer the day's entries AND no Mark done in the menu of a goal task", () => {
  const handlers = setup();

  fireEvent.press(screen.getByTestId(ids.overflow("t-1", "2026-12-24")));

  expect(
    screen.queryByTestId(routineTestIds.occurrenceMenu.markNote),
  ).toBeNull();

  fireEvent.press(screen.getByTestId(ids.menuGoalEntries));

  expect(handlers.onGoalOther).toHaveBeenCalledWith(goalModel);
});
