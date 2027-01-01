import RoutineOccurrenceModel from "./RoutineOccurrenceModel";

const doneMark = {
  doneById: "u-1",
  doneOn: "2026-12-21",
  id: "m-1",
  markedAt: "2026-12-21T10:05:00Z",
  markedById: "u-2",
  note: null,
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
      canRequest: false,
      expensePlan: null,
      maintenance: false,
      mark: null,
      missedOn: null,
      override: null,
      ownerUserId: "u-1",
      request: null,
      roomId: null,
      // Spec 186: an older API sends no links, so nothing is taken out of the stock.
      stockItems: [],
      stockMode: "AUTO",
      task: { ...occurrence.task, weight: 2 },
    });
  });

  it("SHOULD read the stock links of an occurrence WITHOUT the forecast date (spec 186)", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      stockItems: [
        {
          description: "Dog food",
          forecastEmptyDate: "2026-12-30",
          itemId: "i-1",
          quantity: "0.200",
          state: "LOW",
          stockQuantity: "0.500",
          timesLeft: 2,
          unit: "kilogram",
        },
      ],
      stockMode: "ASK",
    });

    expect(result.stockMode).toBe("ASK");
    expect(result.stockItems).toEqual([
      {
        description: "Dog food",
        itemId: "i-1",
        quantity: 0.2,
        state: "LOW",
        stockQuantity: 0.5,
        timesLeft: 2,
        unit: "kilogram",
      },
    ]);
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
      previousTotal: 7,
      routines: {
        "r-1": {
          color: "#0E6B4F",
          icon: "home",
          name: "House",
          owner: { id: "f-1", name: "Family One", type: "FAMILY" },
          readOnly: true,
        },
      },
      summary: {
        done: 2,
        due: 9,
        incomingRequests: 3,
        maintenanceOverdue: 2,
        myOverdue: 4,
        skipped: 1,
      },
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
    expect(day.summary).toEqual({
      done: 2,
      due: 9,
      incomingRequests: 3,
      maintenanceOverdue: 2,
      myOverdue: 4,
      skipped: 1,
    });
    expect(day.previousTotal).toBe(7);
    expect(day.timeZone).toBe("America/Sao_Paulo");
  });

  it("SHOULD leave the zone undefined when the API does not send it AND default empty lists", () => {
    const day = RoutineOccurrenceModel.toDay({
      date: "2026-12-21",
      today: "2026-12-21",
    });

    expect(day.timeZone).toBeUndefined();
    expect(day.items).toEqual([]);
    expect(day.summary).toEqual({
      done: 0,
      due: 0,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    });
    expect(day.rooms).toEqual([]);
    expect(day.previousTotal).toBe(0);
  });
});

describe("missed fields (spec 179)", () => {
  it("SHOULD read MISSED with its missed day AND default an older API to null", () => {
    expect(
      RoutineOccurrenceModel.toOccurrence({
        ...occurrence,
        missedOn: "2026-12-23",
        state: "MISSED",
      }),
    ).toMatchObject({ missedOn: "2026-12-23", state: "MISSED" });
    expect(
      RoutineOccurrenceModel.toOccurrence({
        ...occurrence,
        missedOn: undefined,
      }).missedOn,
    ).toBeNull();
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
      weight: 2,
    });
    expect(result.week).toEqual({ done: 0, target: 1 });
    expect(result.mark).toEqual({
      doneById: null,
      doneOn: "",
      id: "",
      markedAt: "",
      markedById: null,
      note: null,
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
    expect(day.summary).toEqual({
      done: 0,
      due: 0,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    });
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

describe("owner fields (spec 177)", () => {
  it("SHOULD read the owner, the override, the request, canRequest AND the weight", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      canRequest: true,
      override: {
        changedById: "u-1",
        previousUserId: "u-1",
        source: "DIRECT",
        userId: "u-2",
      },
      ownerUserId: "u-2",
      request: {
        expiresAt: "2026-12-23T23:00:00.000Z",
        id: "q-1",
        kind: "SWAP",
        nobodyLeft: true,
        refusedById: "u-3",
        status: "OPEN",
        targetUserId: null,
      },
      task: { ...occurrence.task, weight: 4 },
    });

    expect(result.canRequest).toBe(true);
    expect(result.ownerUserId).toBe("u-2");
    expect(result.override).toEqual({
      changedById: "u-1",
      previousUserId: "u-1",
      source: "DIRECT",
      userId: "u-2",
    });
    expect(result.request).toEqual({
      expiresAt: "2026-12-23T23:00:00.000Z",
      id: "q-1",
      kind: "SWAP",
      nobodyLeft: true,
      refusedById: "u-3",
      status: "OPEN",
      targetUserId: null,
    });
    expect(result.task.weight).toBe(4);
  });

  it("SHOULD fall back to the turn, then to the single assignee, for an older API", () => {
    expect(
      RoutineOccurrenceModel.toOccurrence({ ...occurrence, turnUserId: "u-3" })
        .ownerUserId,
    ).toBe("u-3");
    expect(
      RoutineOccurrenceModel.toOccurrence({
        ...occurrence,
        task: { ...occurrence.task, assigneeIds: ["u-4"] },
        turnUserId: undefined,
      }).ownerUserId,
    ).toBe("u-4");

    const none = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      task: { ...occurrence.task, assigneeIds: ["a", "b"] },
      turnUserId: undefined,
    });

    expect(none.ownerUserId).toBeNull();
    expect(none.override).toBeNull();
    expect(none.request).toBeNull();
    expect(none.canRequest).toBe(false);
    expect(none.task.weight).toBe(2);
  });
});

describe("room and maintenance fields (spec 185)", () => {
  it("SHOULD read the room, the maintenance flag, the note AND the rooms in use", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      maintenance: true,
      mark: { ...doneMark, note: "Used vinegar" },
      roomId: "room-1",
    });

    expect(result.roomId).toBe("room-1");
    expect(result.maintenance).toBe(true);
    expect(result.mark?.note).toBe("Used vinegar");

    const day = RoutineOccurrenceModel.toDay({
      date: "2026-12-21",
      rooms: [
        {
          color: "#C2410C",
          icon: "home",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
      today: "2026-12-21",
    });

    expect(day.rooms).toEqual([
      {
        color: "#C2410C",
        icon: "home",
        id: "room-1",
        name: "Kitchen",
        position: 0,
      },
    ]);
  });

  it("SHOULD read an older API occurrence as no room, not maintenance, no note", () => {
    const result = RoutineOccurrenceModel.toOccurrence({
      ...occurrence,
      mark: { ...doneMark, note: undefined },
    });

    expect(result.roomId).toBeNull();
    expect(result.maintenance).toBe(false);
    expect(result.mark?.note).toBeNull();
  });
});

describe("expense plan chip (spec 188)", () => {
  it("SHOULD read the chip of the occurrence AND no chip as null", () => {
    expect(
      RoutineOccurrenceModel.toOccurrence({
        ...occurrence,
        expensePlan: { currency: "BRL", status: "ACTIVE", value: 35000 },
      }).expensePlan,
    ).toEqual({ currency: "BRL", status: "ACTIVE", value: 35000 });
    expect(
      RoutineOccurrenceModel.toOccurrence(occurrence).expensePlan,
    ).toBeNull();
  });
});
