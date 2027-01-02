import { fireEvent, render, screen } from "@tests";

import {
  fakeT,
  homePending,
  routineHome,
} from "@screens/Home/models/mocks/routinesHome.fixture";
import {
  buildRoutinesHomeSection,
  RoutinesHomeSectionUIModel,
} from "@screens/Home/models/RoutinesHomeSectionUIModel";
import homeTestIds from "@screens/Home/testIds";

import RoutinesSection from "./index";

const clock = { minutes: 600, today: "2026-12-24" };

function routinesOf(data: RoutinesHomeSectionUIModel | undefined, extra = {}) {
  return {
    data,
    dismissToast: jest.fn(),
    isError: false,
    isLoading: false,
    lastSeen: false,
    onRetry: jest.fn(),
    onRoutineGoalAdd: jest.fn(),
    onRoutineGoalUndo: jest.fn(),
    onRoutineOpen: jest.fn(),
    onRoutineOverdue: jest.fn(),
    onRoutinePoints: jest.fn(),
    onRoutineRequests: jest.fn(),
    onRoutinesSeeAll: jest.fn(),
    onRoutineToggle: jest.fn(),
    onRoutineWeek: jest.fn(),
    refetch: jest.fn(),
    toast: null,
    ...extra,
  };
}

function sectionOf(
  overrides: Parameters<typeof routineHome>[0] = {},
  struck: ReturnType<typeof homePending>[] = [],
): RoutinesHomeSectionUIModel {
  return buildRoutinesHomeSection({
    clock,
    home: routineHome(overrides),
    struck,
    t: fakeT,
  }) as RoutinesHomeSectionUIModel;
}

function setup(
  data: RoutinesHomeSectionUIModel | undefined,
  isSplitLayout: boolean,
  extra = {},
) {
  const routines = routinesOf(data, extra);

  render(<RoutinesSection isSplitLayout={isSplitLayout} routines={routines} />);

  return routines;
}

const withLines = {
  summary: {
    ...routineHome().summary,
    incomingRequests: 1,
    myOverdue: 2,
  },
  weekGoals: [
    { done: 2, name: "Gym", routineId: "routine-1", target: 3, taskId: "g1" },
  ],
  weekGoalsTotal: 1,
};

describe.each([
  ["web", true],
  ["phone", false],
])("RoutinesSection list on the %s layout (spec 181)", (_name, split) => {
  it("SHOULD show the progress, the rows AND the check ids with nativeID", () => {
    setup(sectionOf(), split);

    expect(screen.getByText(/home.routines.progress/)).toBeOnTheScreen();
    expect(screen.getByTestId(homeTestIds.routinesProgress)).toBeOnTheScreen();
    expect(screen.getByTestId(homeTestIds.routinesRow("a"))).toBeOnTheScreen();
    expect(
      screen.getByTestId(homeTestIds.routinesCheck("a")).props.nativeID,
    ).toBe(homeTestIds.routinesCheck("a"));
    expect(screen.getByText("Task a")).toBeOnTheScreen();
    expect(screen.getByText("19:00")).toBeOnTheScreen();
  });

  it("SHOULD warn with the stock word only on a row whose items are low or out (spec 186 FR 17)", () => {
    setup(
      sectionOf({
        pending: [
          homePending("a", { stockItems: [{ itemId: "i-1", state: "OUT" }] }),
          homePending("b"),
        ],
        pendingTotal: 2,
      }),
      split,
    );

    expect(
      screen.getByTestId(homeTestIds.routinesStock("a")),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(homeTestIds.routinesStock("a")).props.nativeID,
    ).toBe(homeTestIds.routinesStock("a"));
    expect(screen.getByText("routines.stock.badge.out")).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.routinesStock("b"))).toBeNull();
  });

  it("SHOULD toggle from the circle AND open Today from the name", () => {
    const routines = setup(sectionOf(), split);

    fireEvent.press(screen.getByTestId(homeTestIds.routinesCheck("a")));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesName("a")));

    expect(routines.onRoutineToggle).toHaveBeenCalledWith("a", "2026-12-24");
    expect(routines.onRoutineOpen).toHaveBeenCalledWith("a");
  });

  it("SHOULD show the +N link AND the extra lines, each opening its screen", () => {
    const routines = setup(
      sectionOf({
        ...withLines,
        pending: ["a", "b", "c", "d"].map((id, index) =>
          homePending(id, { time: { kind: "EXACT", time: `1${index}:00` } }),
        ),
        pendingTotal: 4,
      }),
      split,
    );

    fireEvent.press(screen.getByTestId(homeTestIds.routinesMore));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesWeek("g1")));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesOverdue));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesRequests));

    expect(routines.onRoutinesSeeAll).toHaveBeenCalledTimes(1);
    expect(routines.onRoutineWeek).toHaveBeenCalledTimes(1);
    expect(routines.onRoutineOverdue).toHaveBeenCalledTimes(1);
    expect(routines.onRoutineRequests).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(homeTestIds.routinesRow("d"))).toBeNull();
  });

  it("SHOULD show the Overdue word, the Any member badge AND a struck row", () => {
    setup(
      sectionOf(
        {
          pending: [
            homePending("a", {
              anyMember: true,
              time: { kind: "EXACT", time: "08:00" },
            }),
          ],
          pendingTotal: 1,
        },
        [homePending("z")],
      ),
      split,
    );

    expect(screen.getByText("home.routines.overdue")).toBeOnTheScreen();
    expect(screen.getByText("home.routines.anyMember")).toBeOnTheScreen();
    expect(screen.getByLabelText(/home.routines.undoTask/)).toBeOnTheScreen();
  });

  it("SHOULD show the +N week link AND open the week from it", () => {
    const goals = ["g1", "g2", "g3", "g4"].map((taskId) => ({
      done: 1,
      name: `Goal ${taskId}`,
      routineId: "routine-9",
      target: 3,
      taskId,
    }));
    const routines = setup(
      sectionOf({ weekGoals: goals, weekGoalsTotal: 4 }),
      split,
    );

    fireEvent.press(screen.getByTestId(homeTestIds.routinesWeekMore));

    expect(routines.onRoutineWeek).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(homeTestIds.routinesWeek("g3"))).toBeNull();
  });

  it("SHOULD draw only the needs group WHEN there is no week goal", () => {
    setup(
      sectionOf({
        summary: { ...routineHome().summary, myOverdue: 2 },
      }),
      split,
    );

    expect(screen.getByTestId(homeTestIds.routinesOverdue)).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.routinesWeek("g1"))).toBeNull();
  });

  it("SHOULD draw no extra line WHEN there is nothing for them", () => {
    setup(sectionOf(), split);

    expect(screen.queryByTestId(homeTestIds.routinesOverdue)).toBeNull();
    expect(screen.queryByTestId(homeTestIds.routinesRequests)).toBeNull();
    expect(screen.queryByTestId(homeTestIds.routinesMore)).toBeNull();
  });
});

describe("RoutinesSection group labels (spec 181)", () => {
  it("SHOULD label the groups only on the two-column card", () => {
    setup(sectionOf(withLines), true);

    expect(screen.getByText("home.routines.weekHeader")).toBeOnTheScreen();
    expect(screen.getByText("home.routines.needsYou")).toBeOnTheScreen();
  });

  it("SHOULD NOT label the groups on the phone AND say Week: Gym", () => {
    setup(sectionOf(withLines), false);

    expect(screen.queryByText("home.routines.weekHeader")).toBeNull();
    expect(screen.getByText(/home.routines.weekGoal /)).toBeOnTheScreen();
  });
});

describe("RoutinesSection compact states (spec 181)", () => {
  const nothing = {
    pending: [],
    pendingTotal: 0,
    summary: { ...routineHome().summary, done: 0, due: 0, skipped: 0 },
  };
  const allDone = {
    pending: [],
    pendingTotal: 0,
    summary: { ...routineHome().summary, done: 8, due: 8, skipped: 0 },
  };

  it("SHOULD open Today from the nothing-today row with the tomorrow count", () => {
    const routines = setup(sectionOf(nothing), false);

    expect(screen.getByText("home.routines.nothingToday")).toBeOnTheScreen();
    expect(screen.getByText(/home.routines.tomorrow /)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(homeTestIds.routinesNothingToday));

    expect(routines.onRoutinesSeeAll).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show All done with a full bar AND open Today", () => {
    const routines = setup(sectionOf(allDone), false);

    expect(screen.getByText("home.routines.allDone")).toBeOnTheScreen();
    expect(screen.getByTestId(homeTestIds.routinesProgress)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(homeTestIds.routinesAllDone));

    expect(routines.onRoutinesSeeAll).toHaveBeenCalledTimes(1);
  });

  it("SHOULD keep the extra lines AND drop the bar WHEN all done has lines", () => {
    setup(
      sectionOf({ ...allDone, summary: { ...allDone.summary, myOverdue: 1 } }),
      false,
    );

    expect(screen.getByTestId(homeTestIds.routinesOverdue)).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.routinesProgress)).toBeNull();
  });

  it("SHOULD keep the extra lines under nothing today", () => {
    setup(
      sectionOf({ ...nothing, summary: { ...nothing.summary, myOverdue: 2 } }),
      true,
    );

    expect(screen.getByTestId(homeTestIds.routinesOverdue)).toBeOnTheScreen();
  });
});

describe("RoutinesSection loading (spec 181)", () => {
  it("SHOULD draw the skeleton only where the card was seen", () => {
    setup(undefined, false, { isLoading: true, lastSeen: true });

    expect(screen.getByTestId(homeTestIds.routinesLoading)).toBeOnTheScreen();
  });

  it("SHOULD draw nothing otherwise", () => {
    setup(undefined, false, { isLoading: true, lastSeen: false });

    expect(screen.queryByTestId(homeTestIds.routinesLoading)).toBeNull();
  });
});

describe("RoutinesSection points lines (spec 189)", () => {
  const points = {
    points: {
      families: [
        {
          familyId: "f-1",
          goal: {
            earned: 1240,
            points: 1500,
            reached: false,
            reward: "Dinner",
          },
        },
      ],
      requestsToAnswer: 1,
    },
  };

  it("SHOULD draw the goal line AND the requests line, each opening Points", () => {
    const routines = setup(sectionOf(points), true);

    fireEvent.press(screen.getByTestId(homeTestIds.routinesPointsGoal));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesPointsRequests));

    expect(routines.onRoutinePoints).toHaveBeenNthCalledWith(1, "f-1");
    expect(routines.onRoutinePoints).toHaveBeenNthCalledWith(2);
  });

  it("SHOULD draw the reached state WHEN the goal was reached", () => {
    setup(
      sectionOf({
        points: {
          families: [
            {
              familyId: "f-1",
              goal: {
                earned: 1500,
                points: 1500,
                reached: true,
                reward: "Dinner",
              },
            },
          ],
          requestsToAnswer: 0,
        },
      }),
      false,
    );

    expect(
      screen.getByTestId(homeTestIds.routinesPointsGoal),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.routinesPointsRequests)).toBeNull();
  });

  it("SHOULD draw no points line WHEN no family has points on", () => {
    setup(sectionOf(), true);

    expect(screen.queryByTestId(homeTestIds.routinesPointsGoal)).toBeNull();
  });
});

describe("a goal row (spec 191)", () => {
  function goalSection(struck: ReturnType<typeof homePending>[] = []) {
    return sectionOf(
      {
        pending: [
          homePending("w1", {
            goal: { goal: 8, step: 1, total: 7, unit: "GLASSES" },
            name: "Water",
          }),
        ],
      },
      struck,
    );
  }

  it("SHOULD show the progress AND a +step button that logs, in place of the circle", () => {
    const routines = setup(goalSection(), true);

    expect(screen.queryByTestId(homeTestIds.routinesCheck("w1"))).toBeNull();

    fireEvent.press(screen.getByTestId(homeTestIds.routinesGoalAdd("w1")));

    expect(routines.onRoutineGoalAdd).toHaveBeenCalledWith(
      "w1",
      expect.any(String),
    );
  });

  it("SHOULD show Undo WHEN the row lingers after reaching the goal", () => {
    const row = homePending("w1", {
      goal: { goal: 8, step: 1, total: 7, unit: "GLASSES" },
      name: "Water",
    });
    const routines = setup(goalSection([row]), true);

    fireEvent.press(screen.getByTestId(homeTestIds.routinesCheck("w1")));

    expect(routines.onRoutineGoalUndo).toHaveBeenCalledWith(
      "w1",
      expect.any(String),
    );
  });
});
