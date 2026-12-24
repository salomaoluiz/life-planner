import { RoutineHomePending } from "@domain/entities/routine/RoutineHomeEntities";

import {
  compareHomePending,
  compareHomeWeekGoals,
  HomeOrderRow,
} from "./routineHomeOrder";

function order(rows: HomeOrderRow[]): string[] {
  return [...rows].sort(compareHomePending).map((item) => item.taskId);
}

function row(
  id: string,
  time: RoutineHomePending["time"],
  state: HomeOrderRow["state"] = "PENDING",
  name = id,
): HomeOrderRow {
  return { name, state, taskId: id, time };
}

describe("compareHomePending", () => {
  it("SHOULD put overdue first, even an any-time one before an exact one", () => {
    expect(
      order([
        row("exact", { kind: "EXACT", time: "08:00" }),
        row("late", { kind: "ANY" }, "OVERDUE"),
      ]),
    ).toEqual(["late", "exact"]);
  });

  it("SHOULD order exact by time, then periods, then any time", () => {
    expect(
      order([
        row("any", { kind: "ANY" }),
        row("evening", { kind: "PERIOD", period: "EVENING" }),
        row("late", { kind: "EXACT", time: "19:00" }),
        row("morning", { kind: "PERIOD", period: "MORNING" }),
        row("early", { kind: "EXACT", time: "07:30" }),
        row("afternoon", { kind: "PERIOD", period: "AFTERNOON" }),
      ]),
    ).toEqual(["early", "late", "morning", "afternoon", "evening", "any"]);
  });

  it("SHOULD break ties by name without accents, then by id", () => {
    expect(
      order([
        row("b", { kind: "ANY" }, "PENDING", "Zebra"),
        row("a", { kind: "ANY" }, "PENDING", "Água"),
        row("d", { kind: "ANY" }, "PENDING", "Beta"),
        row("c", { kind: "ANY" }, "PENDING", "Beta"),
      ]),
    ).toEqual(["a", "c", "d", "b"]);
  });
});

describe("compareHomeWeekGoals", () => {
  it("SHOULD order by the lowest ratio, then name, then id", () => {
    const goals = [
      { done: 2, name: "Gym", target: 3, taskId: "g" },
      { done: 0, name: "Read", target: 2, taskId: "r" },
      { done: 1, name: "Alpha", target: 2, taskId: "a2" },
      { done: 1, name: "Alpha", target: 2, taskId: "a1" },
      { done: 0, name: "Broken", target: 0, taskId: "z" },
    ];

    expect(
      [...goals].sort(compareHomeWeekGoals).map((goal) => goal.taskId),
    ).toEqual(["r", "a1", "a2", "g", "z"]);
  });
});
