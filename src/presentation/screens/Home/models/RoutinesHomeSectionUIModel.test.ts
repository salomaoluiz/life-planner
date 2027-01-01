import { fakeT, homePending, routineHome } from "./mocks/routinesHome.fixture";
import { buildRoutinesHomeSection } from "./RoutinesHomeSectionUIModel";

const clock = { minutes: 12 * 60, today: "2026-12-24" };

function build(
  overrides: Parameters<typeof routineHome>[0] = {},
  struck: ReturnType<typeof homePending>[] = [],
) {
  return buildRoutinesHomeSection({
    clock,
    home: routineHome(overrides),
    struck,
    t: fakeT,
  });
}

describe("buildRoutinesHomeSection", () => {
  it("SHOULD return null without routines", () => {
    expect(build({ hasRoutines: false })).toBeNull();
  });

  it("SHOULD build the list with 4 of 9 done, skipped counting for the bar", () => {
    const section = build();

    expect(section?.state).toBe("LIST");
    expect(section?.progressLabel).toContain('"done":4');
    expect(section?.progressLabel).toContain('"due":9');
    expect(section?.ratio).toBeCloseTo(5 / 9);
    expect(section?.rows.map((row) => row.taskId)).toEqual(["a", "b"]);
    expect(section?.moreLabel).toBeNull();
  });

  it("SHOULD show 3 rows and +2 for 5 pending", () => {
    const section = build({
      pending: ["a", "b", "c", "d", "e"].map((id, index) =>
        homePending(id, { time: { kind: "EXACT", time: `1${index}:00` } }),
      ),
      pendingTotal: 5,
    });

    expect(section?.rows).toHaveLength(3);
    expect(section?.moreLabel).toContain("home.routines.more");
    expect(section?.moreLabel).toContain('"count":2');
  });

  it("SHOULD be NOTHING_TODAY with the tomorrow count AND say none when 0", () => {
    const some = build({
      summary: { ...routineHome().summary, done: 0, due: 0, skipped: 0 },
    });
    const none = build({
      summary: {
        ...routineHome().summary,
        done: 0,
        due: 0,
        skipped: 0,
        tomorrowDue: 0,
      },
    });

    expect(some?.state).toBe("NOTHING_TODAY");
    expect(some?.tomorrowLabel).toContain('"count":3');
    expect(none?.tomorrowLabel).toBe("home.routines.tomorrowNone");
    expect(some?.rows).toEqual([]);
  });

  it("SHOULD be ALL_DONE when every occurrence is closed, with M of M", () => {
    const section = build({
      pending: [],
      pendingTotal: 0,
      summary: { ...routineHome().summary, done: 8, due: 8, skipped: 0 },
    });

    expect(section?.state).toBe("ALL_DONE");
    expect(section?.allDoneCount).toContain('"done":8');
    expect(section?.ratio).toBe(1);
  });

  it("SHOULD stay a list while the last ticked row is still struck", () => {
    const section = build(
      {
        pending: [],
        pendingTotal: 0,
        summary: { ...routineHome().summary, done: 8, due: 8, skipped: 0 },
      },
      [homePending("z")],
    );

    expect(section?.state).toBe("LIST");
    expect(section?.rows.map((row) => [row.taskId, row.struck])).toEqual([
      ["z", true],
    ]);
  });

  it("SHOULD build the needs-you lines with plural keys AND hide a zero", () => {
    const section = build({
      summary: {
        ...routineHome().summary,
        incomingRequests: 1,
        myOverdue: 2,
      },
    });

    expect(section?.needsYou.overdue).toContain(
      "home.routines.overdueLine_other",
    );
    expect(section?.needsYou.requests).toContain(
      "home.routines.requestsLine_one",
    );
    expect(build()?.needsYou).toEqual({ overdue: null, requests: null });
  });

  it("SHOULD show 2 week lines and a +N line for the rest", () => {
    const goals = ["g1", "g2", "g3"].map((id) => ({
      done: 1,
      name: `Goal ${id}`,
      routineId: "routine-1",
      target: 3,
      taskId: id,
    }));
    const section = build({ weekGoals: goals, weekGoalsTotal: 3 });

    expect(section?.weekLines.map((line) => line.taskId)).toEqual(["g1", "g2"]);
    expect(section?.weekLines[0].dotTint).toBe("#C2410C");
    expect(section?.weekLines[0].label).toContain("home.routines.weekGoal");
    expect(section?.weekMore).toContain("home.routines.weekMore_one");
    expect(
      build({ weekGoals: goals.slice(0, 2), weekGoalsTotal: 2 })?.weekMore,
    ).toBeNull();
  });

  it("SHOULD keep the extra lines in the compact states", () => {
    const section = build({
      pending: [],
      pendingTotal: 0,
      summary: {
        ...routineHome().summary,
        done: 8,
        due: 8,
        myOverdue: 1,
        skipped: 0,
      },
    });

    expect(section?.state).toBe("ALL_DONE");
    expect(section?.needsYou.overdue).toContain("overdueLine_one");
  });

  it("SHOULD build the goal lines (at most 2), the reached state AND the requests to answer (spec 189)", () => {
    const section = build({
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
          {
            familyId: "f-2",
            goal: { earned: 10, points: 10, reached: true, reward: "Trip" },
          },
          {
            familyId: "f-3",
            goal: { earned: 1, points: 5, reached: false, reward: "X" },
          },
          { familyId: "f-4" },
        ],
        requestsToAnswer: 2,
      },
    });

    expect(section?.points.goals.map((goal) => goal.familyId)).toEqual([
      "f-1",
      "f-2",
    ]);
    expect(section?.points.goals[0].ratio).toBeCloseTo(0.8267, 3);
    expect(section?.points.goals[0].reached).toBe(false);
    expect(section?.points.goals[1].reached).toBe(true);
    expect(section?.points.requests).toContain(
      "routines.points.home.requests_other",
    );
  });

  it("SHOULD have no points lines WHEN no family has points on", () => {
    expect(build()?.points).toEqual({ goals: [], requests: null });
  });
});
