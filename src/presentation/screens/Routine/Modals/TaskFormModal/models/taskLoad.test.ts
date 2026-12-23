import { RoutineBalance } from "@domain/entities/routine/RoutineEntities";

import { TaskLoadInput, toTaskLoad } from "./taskLoad";

// 2026-12-23 is a Wednesday: the week is 21-27 Dec.
const base: TaskLoadInput = {
  assigneeIds: [],
  assignMode: "ASSIGNEES",
  endDate: null,
  frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
  startDate: "2026-12-01",
  today: "2026-12-23",
  weight: 2,
};

function balance(): RoutineBalance {
  function task(taskId: string, points: number) {
    return {
      name: taskId,
      occurrences: 1,
      points,
      routineId: "r",
      routineName: "R",
      taskId,
      via: "ASSIGNEE" as const,
      weight: points,
    };
  }

  return {
    balance: null,
    familyId: "f-1",
    members: [
      {
        done: 0,
        name: "Ana",
        planned: 10,
        taskCount: 2,
        tasks: [task("t-1", 4), task("t-other", 6)],
        userId: "u-1",
      },
      {
        done: 0,
        name: "Bia",
        planned: 2,
        taskCount: 0,
        tasks: [],
        userId: "u-2",
      },
    ],
    readOnly: false,
    suggestions: [],
    unassigned: { planned: 0, tasks: [] },
    week: { from: "2026-12-21", phase: "CURRENT", to: "2026-12-27" },
  };
}

it("SHOULD give a daily task weight 2 14 points in 7 times", () => {
  expect(toTaskLoad(base)).toMatchObject({
    count: 7,
    mode: "ANY",
    perMonth: false,
    points: 14,
  });
});

it("SHOULD count Monday, Wednesday and Friday as 3", () => {
  const load = toTaskLoad({
    ...base,
    frequency: {
      interval: 1,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [1, 3, 5],
    },
  });

  expect(load).toMatchObject({ count: 3, points: 6 });
});

it("SHOULD count the target of a weekly goal", () => {
  const load = toTaskLoad({
    ...base,
    frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
    weight: 4,
  });

  expect(load).toMatchObject({ count: 3, points: 12 });
});

it.each([
  [{ interval: 1, kind: "INTERVAL", unit: "MONTH" } as const],
  [{ interval: 1, kind: "INTERVAL", unit: "YEAR" } as const],
  [{ kind: "ONCE" } as const],
])("SHOULD show the month text with the weight for %j", (frequency) => {
  const load = toTaskLoad({ ...base, frequency, weight: 3 });

  expect(load).toMatchObject({ count: 1, perMonth: true, points: 3 });
});

it("SHOULD say who keeps the task", () => {
  expect(toTaskLoad({ ...base, assigneeIds: ["u-1"] }).mode).toBe("ASSIGNEES");
  expect(toTaskLoad({ ...base, assignMode: "ROTATION" }).mode).toBe("ROTATION");
});

it("SHOULD NOT compute your load without the balance, with a rotation or with two people", () => {
  expect(toTaskLoad({ ...base, assigneeIds: ["u-1"] }).mine).toBeNull();
  expect(
    toTaskLoad({
      ...base,
      assigneeIds: ["u-1"],
      assignMode: "ROTATION",
      balance: balance(),
    }).mine,
  ).toBeNull();
  expect(
    toTaskLoad({ ...base, assigneeIds: ["u-1", "u-2"], balance: balance() })
      .mine,
  ).toBeNull();
});

it("SHOULD add the new points to the assignee AND the average of the family", () => {
  const load = toTaskLoad({
    ...base,
    assigneeIds: ["u-2"],
    balance: balance(),
  });

  // Bia 2 + 14 = 16; Ana 10: mean (10 + 16) / 2.
  expect(load.mine).toEqual({ assigneeId: "u-2", mean: 13, points: 16 });
});

it("SHOULD replace the stored points of the task being edited", () => {
  const load = toTaskLoad({
    ...base,
    assigneeIds: ["u-1"],
    balance: balance(),
    existingTaskId: "t-1",
    weight: 1,
  });

  // Ana 10 - 4 + 7 = 13 (no double count); Bia 2: mean 7.5.
  expect(load.mine).toEqual({ assigneeId: "u-1", mean: 7.5, points: 13 });
});

it("SHOULD NOT find an assignee who is not in the balance", () => {
  expect(
    toTaskLoad({ ...base, assigneeIds: ["u-9"], balance: balance() }).mine,
  ).toBeNull();
});
