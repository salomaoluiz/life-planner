import RoutineTaskModel from "./RoutineTaskModel";

const base = {
  archivedAt: null,
  assigneeIds: ["u-1"],
  assignmentMode: "ASSIGNEES",
  endDate: null,
  expensePlan: null,
  history: null,
  id: "t-1",
  lastDoneBefore: null,
  linkedExpenseCount: 0,
  maintenance: { automatic: true, value: false },
  markCount: 4,
  name: "Take out the trash",
  nextDueDate: null,
  notes: "Recycling on Wednesday",
  roomId: null,
  rotation: null,
  routineId: "r-1",
  scheduleChangedOn: null,
  scheduleMode: "CALENDAR",
  startDate: "2026-12-21",
  stockItems: [],
  stockMode: "AUTO",
  weight: 2,
};

describe("toTask", () => {
  it("SHOULD map a weekday task with an exact time", () => {
    expect(
      RoutineTaskModel.toTask({
        ...base,
        frequency: {
          interval: 1,
          kind: "INTERVAL",
          unit: "WEEK",
          weekdays: [5, 1, 3],
        },
        time: { kind: "EXACT", time: "20:00" },
      }),
    ).toEqual({
      ...base,
      commentCount: 0,
      frequency: {
        interval: 1,
        kind: "INTERVAL",
        unit: "WEEK",
        weekdays: [1, 3, 5],
      },
      time: { kind: "EXACT", time: "20:00" },
    });
  });

  it("SHOULD normalize the optional fields", () => {
    expect(
      RoutineTaskModel.toTask({
        id: "t-2",
        name: "x",
        routineId: "r-1",
        startDate: "2026-12-21",
      }),
    ).toMatchObject({
      archivedAt: null,
      assigneeIds: [],
      endDate: null,
      frequency: { kind: "ONCE" },
      notes: null,
      time: { kind: "ANY" },
    });
  });
});

describe("toFrequency", () => {
  it.each([
    [{ interval: 3, kind: "INTERVAL", unit: "MONTH" }],
    [{ interval: 2, kind: "INTERVAL", unit: "DAY" }],
    [{ interval: 1, kind: "INTERVAL", unit: "YEAR" }],
    [{ kind: "TIMES_PER_WEEK", timesPerWeek: 2 }],
    [{ kind: "ONCE" }],
  ])("SHOULD keep %j", (frequency) => {
    expect(RoutineTaskModel.toFrequency(frequency)).toEqual(frequency);
  });

  it("SHOULD fall back to one-time AND to days on an unknown shape", () => {
    expect(RoutineTaskModel.toFrequency(undefined)).toEqual({ kind: "ONCE" });
    expect(
      RoutineTaskModel.toFrequency({
        interval: 1,
        kind: "INTERVAL",
        unit: "X",
      }),
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "DAY" });
  });

  it("SHOULD read weekdays as an empty list when missing", () => {
    expect(
      RoutineTaskModel.toFrequency({
        interval: 1,
        kind: "INTERVAL",
        unit: "WEEK",
      }),
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [] });
  });
});

describe("toTime", () => {
  it("SHOULD map the three kinds AND fall back to any time", () => {
    expect(RoutineTaskModel.toTime({ kind: "EXACT", time: "08:00" })).toEqual({
      kind: "EXACT",
      time: "08:00",
    });
    expect(
      RoutineTaskModel.toTime({ kind: "PERIOD", period: "MORNING" }),
    ).toEqual({
      kind: "PERIOD",
      period: "MORNING",
    });
    expect(RoutineTaskModel.toTime({ kind: "PERIOD", period: "NOON" })).toEqual(
      {
        kind: "ANY",
      },
    );
    expect(RoutineTaskModel.toTime(null)).toEqual({ kind: "ANY" });
  });
});

describe("toArchived", () => {
  it("SHOULD map an archived task row", () => {
    expect(
      RoutineTaskModel.toArchived({
        archivedAt: "2026-11-10T10:00:00Z",
        id: "t",
        name: "Gutter",
      }),
    ).toEqual({
      archivedAt: "2026-11-10T10:00:00Z",
      history: null,
      id: "t",
      name: "Gutter",
    });
  });
});

describe("toTask rotation (spec 175)", () => {
  const rotation = {
    anchorDate: "2026-12-21",
    anchorPosition: 1,
    memberIds: ["u-1", "u-2", "u-3"],
    unit: "WEEK",
  };
  const input = {
    ...base,
    assigneeIds: [],
    frequency: { kind: "ONCE" },
    time: { kind: "ANY" },
  };

  it("SHOULD read a rotation task with its ordered members", () => {
    expect(
      RoutineTaskModel.toTask({
        ...input,
        assignmentMode: "ROTATION",
        rotation,
      }),
    ).toMatchObject({ assignmentMode: "ROTATION", rotation });
  });

  it.each([
    ["an unknown unit", { ...rotation, unit: "DAY" }],
    ["members that are not a list", { ...rotation, memberIds: "u-1" }],
    ["an anchor date that is not a text", { ...rotation, anchorDate: 5 }],
    ["a position that is not an integer", { ...rotation, anchorPosition: 1.5 }],
    ["nothing", null],
  ])("SHOULD fall back to ASSIGNEES for %s", (_name, bad) => {
    expect(
      RoutineTaskModel.toTask({
        ...input,
        assignmentMode: "ROTATION",
        rotation: bad,
      }),
    ).toMatchObject({ assignmentMode: "ASSIGNEES", rotation: null });
  });

  it("SHOULD read an older API task (no mode, no rotation) as ASSIGNEES", () => {
    const older = { ...base, assignmentMode: undefined, rotation: undefined };

    expect(RoutineTaskModel.toTask(older)).toMatchObject({
      assignmentMode: "ASSIGNEES",
      rotation: null,
    });
  });
});

describe("weight (spec 176)", () => {
  it("SHOULD read the weight AND default an absent or invalid one to 2", () => {
    const frequency = { kind: "ONCE" };

    expect(
      RoutineTaskModel.toTask({ ...base, frequency, weight: 4 }).weight,
    ).toBe(4);
    expect(
      RoutineTaskModel.toTask({ ...base, frequency, weight: undefined }).weight,
    ).toBe(2);
    expect(
      RoutineTaskModel.toTask({ ...base, frequency, weight: 9 }).weight,
    ).toBe(2);
    expect(
      RoutineTaskModel.toTask({ ...base, frequency, weight: "x" }).weight,
    ).toBe(2);
  });
});

describe("history (spec 182)", () => {
  it("SHOULD read the chips AND the schedule change date of a task", () => {
    expect(
      RoutineTaskModel.toTask({
        ...base,
        history: { rate30: 92, streak: 4, streakCapped: false },
        scheduleChangedOn: "2026-12-10",
      }),
    ).toMatchObject({
      history: { rate30: 92, streak: 4, streakCapped: false },
      scheduleChangedOn: "2026-12-10",
    });
  });

  it("SHOULD keep a null rate AND read no history from an older API", () => {
    expect(
      RoutineTaskModel.toTask({
        ...base,
        history: { rate30: null, streak: 0, streakCapped: true },
      }).history,
    ).toEqual({ rate30: null, streak: 0, streakCapped: true });
    expect(RoutineTaskModel.toTask(base).history).toBeNull();
  });

  it("SHOULD freeze the numbers of an archived task", () => {
    expect(
      RoutineTaskModel.toArchived({
        archivedAt: "2026-11-30T10:00:00Z",
        history: { rate30: 75, streak: 3 },
        id: "t-9",
        name: "Gutters",
      }),
    ).toEqual({
      archivedAt: "2026-11-30T10:00:00Z",
      history: { rate30: 75, streak: 3 },
      id: "t-9",
      name: "Gutters",
    });
    expect(
      RoutineTaskModel.toArchived({ archivedAt: "x", id: "t-9" }).history,
    ).toBeNull();
  });
});

describe("spec 185 fields", () => {
  it("SHOULD map the room, the mode, the last done, the open date AND the stored maintenance choice", () => {
    expect(
      RoutineTaskModel.toTask({
        ...base,
        lastDoneBefore: "2026-08-12",
        maintenance: { automatic: false, value: true },
        nextDueDate: "2026-11-12",
        roomId: "room-1",
        scheduleMode: "FROM_LAST_DONE",
      }),
    ).toMatchObject({
      lastDoneBefore: "2026-08-12",
      maintenance: { automatic: false, value: true },
      nextDueDate: "2026-11-12",
      roomId: "room-1",
      scheduleMode: "FROM_LAST_DONE",
    });
  });

  it("SHOULD read an older API payload as no room, calendar mode AND automatic non-maintenance", () => {
    expect(
      RoutineTaskModel.toTask({ id: "t-2", routineId: "r-1" }),
    ).toMatchObject({
      lastDoneBefore: null,
      maintenance: { automatic: true, value: false },
      nextDueDate: null,
      roomId: null,
      scheduleMode: "CALENDAR",
    });
  });

  it("SHOULD map a floating WEEK frequency with no weekdays to an empty list", () => {
    expect(
      RoutineTaskModel.toTask({
        ...base,
        frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK" },
        scheduleMode: "FROM_LAST_DONE",
      }).frequency,
    ).toEqual({ interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [] });
  });

  it("SHOULD treat a malformed maintenance object as the automatic default AND keep automatic true unless it is false", () => {
    expect(RoutineTaskModel.toMaintenance({ value: "yes" })).toEqual({
      automatic: true,
      value: false,
    });
    expect(RoutineTaskModel.toMaintenance({ value: true })).toEqual({
      automatic: true,
      value: true,
    });
  });
});

describe("stock links (spec 186)", () => {
  const link = {
    description: "Dog food",
    forecastEmptyDate: "2026-12-30",
    itemId: "i-1",
    quantity: "0.200",
    state: "OK",
    stockQuantity: "1.200",
    timesLeft: 6,
    unit: "kilogram",
  };

  it("SHOULD read the mode AND the links of a task with the forecast date", () => {
    const task = RoutineTaskModel.toTask({
      ...base,
      frequency: { kind: "ONCE" },
      stockItems: [link, { ...link, forecastEmptyDate: null, itemId: "i-2" }],
      stockMode: "ASK",
      time: { kind: "ANY" },
    });

    expect(task.stockMode).toBe("ASK");
    expect(task.stockItems[0]).toEqual({
      description: "Dog food",
      forecastEmptyDate: "2026-12-30",
      itemId: "i-1",
      quantity: 0.2,
      state: "OK",
      stockQuantity: 1.2,
      timesLeft: 6,
      unit: "kilogram",
    });
    expect(task.stockItems[1].forecastEmptyDate).toBeNull();
  });

  it("SHOULD read an older payload as no links AND the automatic mode", () => {
    const older: Record<string, unknown> = { ...base };

    delete older.stockItems;
    delete older.stockMode;

    const task = RoutineTaskModel.toTask({
      ...older,
      frequency: { kind: "ONCE" },
      time: { kind: "ANY" },
    });

    expect(task.stockItems).toEqual([]);
    expect(task.stockMode).toBe("AUTO");
  });
});

describe("expense plan (spec 188)", () => {
  it("SHOULD read the plan of a task AND no plan as null", () => {
    const frequency = { interval: 6, kind: "INTERVAL", unit: "MONTH" };
    const withPlan = RoutineTaskModel.toTask({
      ...base,
      expensePlan: {
        categoryId: "cat-1",
        currency: "BRL",
        description: "Pest control",
        recurrenceId: "rec-1",
        status: "ACTIVE",
        value: 35000,
      },
      frequency,
      time: { kind: "ANY" },
    });
    const without = RoutineTaskModel.toTask({
      ...base,
      frequency,
      time: { kind: "ANY" },
    });

    expect(withPlan.expensePlan).toMatchObject({
      recurrenceId: "rec-1",
      status: "ACTIVE",
      value: 35000,
    });
    expect(without.expensePlan).toBeNull();
  });
});

it("SHOULD read the comment count of a task (spec 190)", () => {
  expect(
    RoutineTaskModel.toTask({ ...base, commentCount: 27 } as never)
      .commentCount,
  ).toBe(27);
});
