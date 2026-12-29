import RoutineOccurrenceModel from "./RoutineOccurrenceModel";

const doneMark = {
  doneById: "u-1",
  doneOn: "2026-12-21",
  id: "m-1",
  markedAt: "2026-12-21T10:05:00Z",
  markedById: "u-2",
  skipReason: null,
  skipReasonKey: null,
  status: "DONE",
  turnUserId: null,
  weight: null,
};

const occurrence = {
  dueDate: "2026-12-21",
  mark: null,
  routineId: "r-1",
  state: "OVERDUE",
  task: {
    assigneeIds: ["u-1"],
    assignmentMode: "ASSIGNEES",
    frequencyKind: "TIMES_PER_WEEK",
    name: "Run",
    rotationNext: null,
    rotationUnit: null,
    time: { kind: "PERIOD", period: "MORNING" },
  },
  taskId: "t-1",
  turnUserId: null,
  week: { done: 1, target: 2 },
};

describe("toOccurrence", () => {
  it("SHOULD read a pending occurrence with its week counters", () => {
    expect(RoutineOccurrenceModel.toOccurrence(occurrence)).toEqual({
      ...occurrence,
      mark: null,
    });
  });

  it("SHOULD read a done mark (done by one user, marked by another)", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      mark: doneMark,
      state: "DONE",
    });

    expect(result.mark).toEqual(doneMark);
  });

  it("SHOULD read a skipped mark with a key AND a text", () => {
    const mark = RoutineOccurrenceModel.toMark({
      ...doneMark,
      doneById: null,
      skipReason: "Rain",
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    });

    expect(mark).toMatchObject({
      doneById: null,
      skipReason: "Rain",
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    });
  });

  it("SHOULD allow a former member (null user columns) AND drop an unknown reason key", () => {
    const mark = RoutineOccurrenceModel.toMark({
      ...doneMark,
      doneById: null,
      markedById: null,
      skipReasonKey: "SOMETHING",
    });

    expect(mark).toMatchObject({
      doneById: null,
      markedById: null,
      skipReasonKey: null,
    });
  });

  it("SHOULD fall back to pending, interval AND no week for unknown values", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      state: "WEIRD",
      task: { ...occurrence.task, frequencyKind: "WEIRD" },
      week: undefined,
    });

    expect(result).toMatchObject({ state: "PENDING", week: null });
    expect(result.task.frequencyKind).toBe("INTERVAL");
  });
});

describe("toDay", () => {
  it("SHOULD read the lists, the routines, the summary AND the zone", () => {
    const day = RoutineOccurrenceModel.toDay({
      date: "2026-12-21",
      items: [occurrence],
      previous: [],
      routines: {
        "r-1": {
          color: "#0E6B4F",
          icon: "home",
          name: "House",
          owner: { id: "f-1", name: "Family One", type: "FAMILY" },
          readOnly: true,
        },
      },
      summary: { done: 2, due: 9, skipped: 1 },
      timeZone: "America/Sao_Paulo",
      today: "2026-12-21",
      upcoming: [occurrence],
      weekGoals: [],
    });

    expect(day.items).toHaveLength(1);
    expect(day.upcoming).toHaveLength(1);
    expect(day.routines["r-1"]).toMatchObject({
      name: "House",
      readOnly: true,
    });
    expect(day.summary).toEqual({ done: 2, due: 9, skipped: 1 });
    expect(day.timeZone).toBe("America/Sao_Paulo");
  });

  it("SHOULD leave the zone undefined when the API does not send it AND default empty lists", () => {
    const day = RoutineOccurrenceModel.toDay({
      date: "2026-12-21",
      today: "2026-12-21",
    });

    expect(day.timeZone).toBeUndefined();
    expect(day.items).toEqual([]);
    expect(day.summary).toEqual({ done: 0, due: 0, skipped: 0 });
  });
});

describe("defaults", () => {
  it("SHOULD default every missing field of an occurrence, a mark AND a week", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      dueDate: "2026-12-21",
      mark: {},
      routineId: "r-1",
      taskId: "t-1",
      week: {},
    });

    expect(result.task).toEqual({
      assigneeIds: [],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: "",
      rotationNext: null,
      rotationUnit: null,
      time: expect.anything(),
    });
    expect(result.week).toEqual({ done: 0, target: 1 });
    expect(result.mark).toEqual({
      doneById: null,
      doneOn: "",
      id: "",
      markedAt: "",
      markedById: null,
      skipReason: null,
      skipReasonKey: null,
      status: "DONE",
      turnUserId: null,
      weight: null,
    });
  });

  it("SHOULD read a routine ref with every field missing", () => {
    const day = RoutineOccurrenceModel.toDay({
      date: "2026-12-21",
      routines: { "r-1": { owner: { id: "f-1" } }, "r-2": {} },
      summary: {},
      today: "2026-12-21",
    });

    expect(day.routines["r-1"]).toEqual({
      color: "",
      icon: "",
      name: "",
      owner: { id: "f-1", name: "", type: undefined },
      readOnly: false,
    });
    expect(day.routines["r-2"].owner.id).toBe("undefined");
    expect(day.summary).toEqual({ done: 0, due: 0, skipped: 0 });
  });
});

describe("rotation fields (spec 175)", () => {
  it("SHOULD read the turn, the mode, the unit and the next turn", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      mark: { ...doneMark, turnUserId: "u-2" },
      task: {
        ...occurrence.task,
        assignmentMode: "ROTATION",
        rotationNext: { date: "2026-12-23", userId: "u-3" },
        rotationUnit: "OCCURRENCE",
      },
      turnUserId: "u-2",
    });

    expect(result.turnUserId).toBe("u-2");
    expect(result.mark?.turnUserId).toBe("u-2");
    expect(result.task).toMatchObject({
      assignmentMode: "ROTATION",
      rotationNext: { date: "2026-12-23", userId: "u-3" },
      rotationUnit: "OCCURRENCE",
    });
  });

  it("SHOULD read an older API occurrence (no new fields) as ASSIGNEES with no turn", () => {
    const task = {
      ...occurrence.task,
      assignmentMode: undefined,
      rotationNext: undefined,
      rotationUnit: undefined,
    };
    const older = { ...occurrence, turnUserId: undefined };
    const result = RoutineOccurrenceModel.toOccurrence({ ...older, task });

    expect(result.turnUserId).toBeNull();
    expect(result.task).toMatchObject({
      assignmentMode: "ASSIGNEES",
      rotationNext: null,
      rotationUnit: null,
    });
  });

  it("SHOULD drop a rotation next turn or unit it cannot read", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      task: {
        ...occurrence.task,
        rotationNext: { date: 5 },
        rotationUnit: "DAY",
      },
    });

    expect(result.task.rotationNext).toBeNull();
    expect(result.task.rotationUnit).toBeNull();
  });
});

describe("mark weight (spec 176)", () => {
  it("SHOULD read the stored weight AND keep null when absent or invalid", () => {
    expect(RoutineOccurrenceModel.toMark({ weight: 4 }).weight).toBe(4);
    expect(RoutineOccurrenceModel.toMark({}).weight).toBeNull();
    expect(RoutineOccurrenceModel.toMark({ weight: 7 }).weight).toBeNull();
  });
});
