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
