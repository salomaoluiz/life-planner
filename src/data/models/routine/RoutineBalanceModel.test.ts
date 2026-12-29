import RoutineBalanceModel from "./RoutineBalanceModel";

const full = {
  balance: { balanced: false, mean: 11.33, spread: 16, tolerance: 2.27 },
  familyId: "f-1",
  members: [
    {
      done: 8,
      name: "Ana",
      planned: 21,
      taskCount: 1,
      tasks: [
        {
          name: "Clean the bathroom",
          occurrences: 1,
          points: 4,
          routineId: "r-1",
          routineName: "House",
          taskId: "t-1",
          via: "ASSIGNEE",
          weight: 4,
        },
      ],
      userId: "u-1",
    },
  ],
  readOnly: false,
  suggestions: [
    {
      fromUserId: "u-1",
      occurrences: 1,
      points: 4,
      routineName: "House",
      spreadAfter: 9,
      spreadBefore: 16,
      taskId: "t-1",
      taskName: "Clean the bathroom",
      toUserId: "u-3",
      weight: 4,
    },
  ],
  unassigned: {
    planned: 14,
    tasks: [
      {
        assigneeIds: ["u-1", "u-3"],
        name: "Walk the dog",
        occurrences: 7,
        points: 14,
        routineName: "Dog",
        taskId: "t-9",
        weight: 2,
      },
    ],
  },
  week: { from: "2026-12-21", phase: "CURRENT", to: "2026-12-27" },
};

describe("RoutineBalanceModel", () => {
  it("SHOULD map the whole contract", () => {
    expect(RoutineBalanceModel.toBalance(full)).toEqual(full);
  });

  it("SHOULD keep a null balance AND fall back to empty lists, zeros and CURRENT", () => {
    const result = RoutineBalanceModel.toBalance({
      balance: null,
      familyId: "f-1",
      members: [{ done: "3", planned: "NaN", userId: "u-1" }],
      week: { from: "a", phase: "WHENEVER", to: "b" },
    });

    expect(result.balance).toBeNull();
    expect(result.suggestions).toEqual([]);
    expect(result.unassigned).toEqual({ planned: 0, tasks: [] });
    expect(result.week.phase).toBe("CURRENT");
    expect(result.members[0]).toEqual({
      done: 3,
      name: "",
      planned: 0,
      taskCount: 0,
      tasks: [],
      userId: "u-1",
    });
    expect(result.readOnly).toBe(false);
  });

  it("SHOULD survive a garbage payload", () => {
    const result = RoutineBalanceModel.toBalance({
      balance: "x",
      members: "x",
      suggestions: 4,
      unassigned: { tasks: [{ assigneeIds: "x" }] },
    });

    expect(result.members).toEqual([]);
    expect(result.balance).toBeNull();
    expect(result.unassigned.tasks[0].assigneeIds).toEqual([]);
  });

  it("SHOULD read a rotation task AND the read-only flag", () => {
    const result = RoutineBalanceModel.toBalance({
      ...full,
      members: [
        {
          ...full.members[0],
          tasks: [{ ...full.members[0].tasks[0], via: "ROTATION" }],
        },
      ],
      readOnly: true,
    });

    expect(result.members[0].tasks[0].via).toBe("ROTATION");
    expect(result.readOnly).toBe(true);
  });
  it("SHOULD default every missing field of tasks, suggestions AND unassigned tasks", () => {
    const result = RoutineBalanceModel.toBalance({
      members: [{ tasks: [{}] }],
      suggestions: [{}],
      unassigned: { tasks: [{}] },
    });

    expect(result.familyId).toBe("");
    expect(result.week).toEqual({ from: "", phase: "CURRENT", to: "" });
    expect(result.members[0].userId).toBe("");
    expect(result.members[0].tasks[0]).toEqual({
      name: "",
      occurrences: 0,
      points: 0,
      routineId: "",
      routineName: "",
      taskId: "",
      via: "ASSIGNEE",
      weight: 0,
    });
    expect(result.suggestions[0]).toEqual({
      fromUserId: "",
      occurrences: 0,
      points: 0,
      routineName: "",
      spreadAfter: 0,
      spreadBefore: 0,
      taskId: "",
      taskName: "",
      toUserId: "",
      weight: 0,
    });
    expect(result.unassigned.tasks[0]).toEqual({
      assigneeIds: [],
      name: "",
      occurrences: 0,
      points: 0,
      routineName: "",
      taskId: "",
      weight: 0,
    });
  });

  it("SHOULD default a missing unassigned block AND a missing balance", () => {
    const result = RoutineBalanceModel.toBalance({
      balance: { tolerance: "x" },
    });

    expect(result.unassigned).toEqual({ planned: 0, tasks: [] });
    expect(result.balance).toEqual({
      balanced: false,
      mean: 0,
      spread: 0,
      tolerance: 0,
    });
  });
});
