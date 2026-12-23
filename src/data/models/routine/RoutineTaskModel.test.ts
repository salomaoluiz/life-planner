import RoutineTaskModel from "./RoutineTaskModel";

const base = {
  archivedAt: null,
  assigneeIds: ["u-1"],
  endDate: null,
  id: "t-1",
  markCount: 4,
  name: "Take out the trash",
  notes: "Recycling on Wednesday",
  routineId: "r-1",
  startDate: "2026-12-21",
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
    ).toEqual({ archivedAt: "2026-11-10T10:00:00Z", id: "t", name: "Gutter" });
  });
});
