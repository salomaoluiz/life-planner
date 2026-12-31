import RoutineHistoryModel from "./RoutineHistoryModel";

const payload = {
  countFrom: "2026-09-01",
  days: [
    {
      date: "2026-12-14",
      kind: "DUE",
      mark: null,
      ownerUserId: "u-3",
      state: "MISSED",
    },
    {
      actions: ["UNDO"],
      date: "2026-12-18",
      daysEarly: 1,
      kind: "DUE",
      mark: {
        doneById: "u-2",
        doneOn: "2026-12-17",
        markedAt: "2026-12-17T22:10:00Z",
        markedById: "u-2",
        skipReason: null,
        skipReasonKey: null,
        status: "DONE",
        turnUserId: "u-2",
      },
      ownerUserId: "u-2",
      state: "DONE",
    },
    {
      date: "2026-12-08",
      kind: "OFF_SCHEDULE",
      mark: null,
      ownerUserId: null,
      reason: "BEFORE_SCHEDULE_CHANGE",
      state: "DONE",
    },
    { date: "2026-12-09", kind: "DUE", mark: null, state: "WHATEVER" },
  ],
  month: "2026-12",
  people: {
    "u-1": { kind: "VIEWER", name: "Alex" },
    "u-2": { kind: "MEMBER", name: "Sam" },
  },
  range: { firstMonth: "2025-12", lastMonth: "2026-12" },
  routine: {
    color: "#112233",
    icon: "home",
    id: "r-1",
    name: "House",
    owner: { id: "f-1", name: "Family One", type: "FAMILY" },
    readOnly: false,
  },
  stats: {
    closedInLookback: 13,
    coveredCount: 1,
    doers: [{ count: 5, former: false, name: "Alex", userId: "u-1" }],
    period: {
      cutByCountFrom: false,
      done: 11,
      from: "2026-11-25",
      key: "30D",
      missed: 1,
      rate: 92,
      skipped: 1,
      to: "2026-12-24",
      unit: "OCCURRENCE",
    },
    record: { capped: false, from: "2026-11-06", length: 14, to: "2026-12-11" },
    streak: { brokenOn: null, capped: false, current: 4, since: "2026-12-16" },
  },
  task: {
    archivedOn: null,
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    id: "t-1",
    name: "Take out the trash",
    routineId: "r-1",
    scheduleChangedOn: "2026-12-10",
    startDate: "2026-09-01",
    time: { kind: "ANY" },
  },
  timeZone: "America/Sao_Paulo",
  today: "2026-12-24",
};

describe("toHistory", () => {
  it("SHOULD map the contract example", () => {
    const history = RoutineHistoryModel.toHistory(payload);

    expect(history.today).toBe("2026-12-24");
    expect(history.range).toEqual({
      firstMonth: "2025-12",
      lastMonth: "2026-12",
    });
    expect(history.routine).toMatchObject({ id: "r-1", name: "House" });
    expect(history.task).toMatchObject({
      archivedOn: null,
      scheduleChangedOn: "2026-12-10",
    });
    expect(history.people["u-1"]).toEqual({ kind: "VIEWER", name: "Alex" });
    expect(history.stats?.streak.current).toBe(4);
    expect(history.stats?.period.rate).toBe(92);
    expect(history.stats?.doers).toHaveLength(1);
  });

  it("SHOULD drop a day with an unknown state AND default what is missing", () => {
    const history = RoutineHistoryModel.toHistory(payload);

    expect(history.days.map((day) => day.date)).toEqual([
      "2026-12-14",
      "2026-12-18",
      "2026-12-08",
    ]);
    expect(history.days[0]).toMatchObject({
      actions: [],
      daysEarly: 0,
      reason: null,
    });
    expect(history.days[1]).toMatchObject({ actions: ["UNDO"], daysEarly: 1 });
    expect(history.days[2]).toMatchObject({
      kind: "OFF_SCHEDULE",
      reason: "BEFORE_SCHEDULE_CHANGE",
    });
  });

  it("SHOULD tolerate stats null AND doers null", () => {
    expect(
      RoutineHistoryModel.toHistory({ ...payload, stats: null }).stats,
    ).toBeNull();

    const personal = RoutineHistoryModel.toHistory({
      ...payload,
      stats: { ...payload.stats, coveredCount: null, doers: null },
    });

    expect(personal.stats?.doers).toBeNull();
    expect(personal.stats?.coveredCount).toBeNull();
  });
});

describe("defaults", () => {
  it("SHOULD default every field WHEN the payload is empty", () => {
    const history = RoutineHistoryModel.toHistory({});

    expect(history).toMatchObject({
      countFrom: "",
      days: [],
      month: "",
      people: {},
      range: { firstMonth: "", lastMonth: "" },
      stats: null,
      timeZone: "",
      today: "",
    });
  });

  it("SHOULD default the person AND drop actions that are unknown", () => {
    const history = RoutineHistoryModel.toHistory({
      ...payload,
      days: [
        {
          actions: ["SKIP", "FLY"],
          date: "2026-12-01",
          reason: "NOT_DUE",
          state: "SKIPPED",
        },
        { date: 5, state: "DONE" },
      ],
      people: { "u-9": {} },
    });

    expect(history.people["u-9"]).toEqual({ kind: "MEMBER", name: "" });
    expect(history.days).toHaveLength(1);
    expect(history.days[0]).toMatchObject({
      actions: ["SKIP"],
      kind: "DUE",
      reason: "NOT_DUE",
    });
  });
});

describe("toMark", () => {
  it("SHOULD default a mark with no fields", () => {
    expect(RoutineHistoryModel.toMark({})).toEqual({
      doneById: null,
      doneOn: "",
      markedAt: "",
      markedById: null,
      note: null,
      skipReason: null,
      skipReasonKey: null,
      status: "DONE",
      turnUserId: null,
    });
  });

  it("SHOULD keep a skipped mark with a known reason key", () => {
    expect(
      RoutineHistoryModel.toMark({
        skipReason: "Sick",
        skipReasonKey: "NO_TIME",
        status: "SKIPPED",
      }),
    ).toMatchObject({
      skipReason: "Sick",
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    });
  });
});

describe("toStats", () => {
  it("SHOULD default every stat WHEN the payload is empty", () => {
    const stats = RoutineHistoryModel.toStats({});

    expect(stats).toMatchObject({
      closedInLookback: 0,
      coveredCount: null,
      doers: null,
      period: { key: "30D", rate: null, unit: "OCCURRENCE" },
      record: { capped: false, from: null, length: 0, to: null },
      streak: { brokenOn: null, capped: false, current: 0, since: null },
    });
  });

  it("SHOULD map the weekly unit, a known key AND doers with defaults", () => {
    const stats = RoutineHistoryModel.toStats({
      doers: [{ former: true }],
      period: { cutByCountFrom: true, key: "12M", unit: "WEEK" },
      record: { capped: true },
      streak: { capped: true },
    });

    expect(stats.period).toMatchObject({
      cutByCountFrom: true,
      key: "12M",
      unit: "WEEK",
    });
    expect(stats.doers).toEqual([
      { count: 0, former: true, name: "", userId: null },
    ]);
    expect(stats.record.capped).toBe(true);
    expect(stats.streak.capped).toBe(true);
  });
});

describe("note and days late (spec 185)", () => {
  it("SHOULD read the note of a mark AND the days late of a day", () => {
    const day = RoutineHistoryModel.toDay({
      date: "2026-12-22",
      daysLate: 3,
      mark: { doneOn: "2026-12-25", note: "Used vinegar", status: "DONE" },
      state: "DONE",
    });

    expect(day?.daysLate).toBe(3);
    expect(day?.mark?.note).toBe("Used vinegar");
  });

  it("SHOULD read an older API day as on time with no note", () => {
    const day = RoutineHistoryModel.toDay({
      date: "2026-12-22",
      mark: { doneOn: "2026-12-22", status: "DONE" },
      state: "DONE",
    });

    expect(day?.daysLate).toBeNull();
    expect(day?.mark?.note).toBeNull();
  });
});
