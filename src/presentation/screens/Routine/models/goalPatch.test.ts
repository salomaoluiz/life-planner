import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineWeek,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineHome } from "@domain/entities/routine/RoutineHomeEntities";

import {
  addToGoalTotal,
  goalOnDay,
  goalOnHome,
  goalOnOverdue,
  goalOnWeek,
  goalPatch,
} from "./goalPatch";

const target = { dueDate: "2026-12-24", taskId: "t-1" };

function occurrence(
  total: number,
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  return {
    dueDate: "2026-12-24",
    goal: { goal: 8, step: 1, total, unit: "GLASSES" },
    mark: null,
    state: "PENDING",
    taskId: "t-1",
    ...overrides,
  } as unknown as RoutineOccurrence;
}

describe("addToGoalTotal", () => {
  it("SHOULD sum exactly in hundredths AND never go below zero", () => {
    expect(addToGoalTotal(2.5, 0.1)).toBe(2.6);
    expect(addToGoalTotal(0.1, 0.2)).toBe(0.3);
    expect(addToGoalTotal(1, -3)).toBe(0);
  });
});

describe("goalPatch", () => {
  it("SHOULD give the done look when the total reaches the goal (7 of 8 + 1)", () => {
    const next = goalPatch(occurrence(7), { delta: 1 }, "2026-12-24");

    expect(next.goal?.total).toBe(8);
    expect(next.state).toBe("DONE");
  });

  it("SHOULD give the open look back when a done day drops below the goal", () => {
    const done = occurrence(8, { state: "DONE" });

    expect(goalPatch(done, { delta: -1 }, "2026-12-24").state).toBe("PENDING");
    expect(
      goalPatch(
        occurrence(8, { dueDate: "2026-12-20", state: "DONE" }),
        { delta: -1 },
        "2026-12-24",
      ).state,
    ).toBe("OVERDUE");
  });

  it("SHOULD keep a skipped day skipped AND an occurrence without goal untouched", () => {
    const skipped = goalPatch(
      occurrence(8, { state: "SKIPPED" }),
      { delta: 1 },
      "2026-12-24",
    );
    const plain = { ...occurrence(0), goal: undefined } as RoutineOccurrence;

    expect(skipped.state).toBe("SKIPPED");
    expect(goalPatch(plain, { delta: 1 }, "2026-12-24")).toBe(plain);
  });

  it("SHOULD set the total from the answer of the API", () => {
    expect(
      goalPatch(occurrence(3), { total: 5 }, "2026-12-24").goal?.total,
    ).toBe(5);
  });
});

describe("the cached reads", () => {
  it("SHOULD patch only the targeted occurrence in the day, the week AND the overdue", () => {
    const other = occurrence(1, { taskId: "t-2" });
    const day = goalOnDay(
      {
        items: [occurrence(1), other],
        previous: [],
        upcoming: [],
        weekGoals: [],
      } as unknown as RoutineDay,
      target,
      { delta: 2 },
      "2026-12-24",
    );
    const week = goalOnWeek(
      { items: [occurrence(1)] } as unknown as RoutineWeek,
      target,
      { delta: 2 },
      "2026-12-24",
    );
    const overdue = goalOnOverdue(
      { missed: [], overdue: [occurrence(1)] } as unknown as RoutineOverdue,
      target,
      { delta: 2 },
      "2026-12-24",
    );

    expect(day.items[0].goal?.total).toBe(3);
    expect(day.items[1]).toBe(other);
    expect(week.items[0].goal?.total).toBe(3);
    expect(overdue.overdue[0].goal?.total).toBe(3);
  });

  it("SHOULD patch the goal of a Home row", () => {
    const home = goalOnHome(
      {
        pending: [
          {
            dueDate: "2026-12-24",
            goal: { goal: 8, step: 1, total: 7, unit: "GLASSES" },
            taskId: "t-1",
          },
          { dueDate: "2026-12-24", taskId: "t-2" },
        ],
      } as unknown as RoutineHome,
      target,
      { delta: 1 },
    );

    expect(home.pending[0].goal?.total).toBe(8);
    expect(home.pending[1].goal).toBeUndefined();
  });
});
