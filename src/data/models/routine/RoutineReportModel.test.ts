import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineReportModel from "./RoutineReportModel";

const period = {
  countUntil: "2026-12-24",
  current: true,
  end: "2026-12-31",
  kind: "MONTH",
  range: { first: "2025-12-01", last: "2026-12-01" },
  start: "2026-12-01",
};

describe("RoutineReportModel.toReport (spec 183)", () => {
  it("SHOULD map the contract example", () => {
    const result = RoutineReportModel.toReport({
      fairShare: 53,
      hasRoutines: true,
      highlights: {
        alerts: [
          {
            count: 3,
            endedById: "user-3",
            endedOn: "2026-12-22",
            endedState: "DONE",
            from: "2026-12-01",
            name: "Clean",
            taskId: "task-1",
            to: "2026-12-15",
            userId: "user-3",
          },
        ],
        mostMissed: [
          { missed: 5, name: "Clean", routineId: "r-1", taskId: "task-1" },
        ],
        streaks: [
          {
            capped: false,
            length: 21,
            name: "Feed",
            routineId: "r-1",
            taskId: "task-2",
            unit: "WEEK",
          },
        ],
      },
      overview: {
        done: 93,
        missed: 17,
        previous: { done: 118, missed: 24, rate: 83, skipped: 9 },
        rate: 85,
        rateDelta: 2,
        skipped: 8,
      },
      owners: [
        { id: "user-1", name: null, type: "USER" },
        { id: "family-1", name: "Family", type: "FAMILY" },
      ],
      people: [
        {
          coveredByOthers: 0,
          coveredOthers: 3,
          done: 38,
          kind: "VIEWER",
          load: 70,
          missed: 2,
          name: "Alex",
          ownDone: 41,
          rate: 93,
          skipped: 4,
          userId: "user-1",
        },
        {
          done: 2,
          formerKey: "fm-0123456789",
          kind: "FORMER_MEMBER",
          missed: 0,
          name: null,
          ownDone: 2,
          rate: 100,
          skipped: 0,
          userId: null,
        },
      ],
      period,
      previous: { end: "2026-11-30", start: "2026-11-01" },
      routines: [
        {
          archived: false,
          color: "#000000",
          done: 44,
          icon: "home",
          id: "r-1",
          missed: 11,
          name: "House",
          owner: { id: "family-1", type: "FAMILY" },
          rate: 80,
          skipped: 3,
        },
      ],
      series: [
        {
          done: 21,
          from: "2026-12-01",
          future: false,
          missed: 3,
          to: "2026-12-06",
        },
      ],
      timeZone: "America/Sao_Paulo",
      today: "2026-12-24",
      unowned: { hasTasks: true, missed: 3, skipped: 1 },
    });

    expect(result.overview).toMatchObject({
      done: 93,
      previous: { done: 118, rate: 83 },
      rate: 85,
      rateDelta: 2,
    });
    expect(result.period.range).toEqual({
      first: "2025-12-01",
      last: "2026-12-01",
    });
    expect(result.people.map((person) => person.userKey)).toEqual([
      "user-1",
      "fm-0123456789",
    ]);
    expect(result.people[1]).toMatchObject({
      coveredOthers: null,
      kind: "FORMER_MEMBER",
      load: null,
      name: null,
      userId: null,
    });
    expect(result.owners[0]).toEqual({
      id: "user-1",
      name: null,
      type: OwnerType.USER,
    });
    expect(result.highlights.streaks[0].unit).toBe("WEEK");
    expect(result.highlights.alerts[0]).toMatchObject({
      endedById: "user-3",
      endedState: "DONE",
    });
    expect(result.unowned).toEqual({ hasTasks: true, missed: 3, skipped: 1 });
    expect(result.timeZone).toBe("America/Sao_Paulo");
  });

  it("SHOULD tolerate null fair share, unowned, rate delta AND an open alert", () => {
    const result = RoutineReportModel.toReport({
      fairShare: null,
      hasRoutines: false,
      highlights: {
        alerts: [{ count: 3, endedOn: null, from: "a", taskId: "t", to: "b" }],
        mostMissed: [],
        streaks: [],
      },
      overview: {
        done: 0,
        missed: 0,
        previous: {},
        rate: null,
        rateDelta: null,
        skipped: 0,
      },
      owners: [],
      people: [],
      period,
      previous: { end: "2026-11-30", start: "2026-11-01" },
      routines: [],
      series: [],
      today: "2026-12-24",
      unowned: null,
    });

    expect(result.fairShare).toBeNull();
    expect(result.unowned).toBeNull();
    expect(result.overview.rateDelta).toBeNull();
    expect(result.overview.rate).toBeNull();
    expect(result.highlights.alerts[0]).toMatchObject({
      endedById: null,
      endedOn: null,
      endedState: null,
      userId: null,
    });
    expect(result.timeZone).toBeUndefined();
  });

  it("SHOULD fall back on an empty payload", () => {
    const result = RoutineReportModel.toReport({ today: "2026-12-24" });

    expect(result).toMatchObject({
      hasRoutines: false,
      owners: [],
      people: [],
      routines: [],
      series: [],
    });
    expect(result.period.kind).toBe("WEEK");
  });
});

describe("RoutineReportModel.toPersonReport (spec 183)", () => {
  it("SHOULD map the items, drop an unknown relation to OWN AND keep the people names", () => {
    const result = RoutineReportModel.toPersonReport({
      counts: { all: 3, covered: 1, missed: 1, skipped: 1 },
      items: [
        {
          daysEarly: 1,
          doneById: "user-1",
          dueDate: "2026-12-23",
          ownerUserId: "user-2",
          relation: "IN_PLACE_OF",
          routineColor: "#111111",
          routineIcon: "home",
          routineId: "r-1",
          routineName: "House",
          skipReason: null,
          skipReasonKey: null,
          state: "DONE",
          taskId: "t-1",
          taskName: "Trash",
        },
        {
          dueDate: "2026-12-22",
          relation: "WEIRD",
          skipReason: "Away",
          skipReasonKey: "TRAVELING",
          state: "SKIPPED",
          taskId: "t-2",
        },
      ],
      people: {
        "user-1": { kind: "VIEWER", name: "Alex" },
        "user-3": { kind: "MEMBER", name: null },
      },
      period,
      person: {
        fairShare: 53,
        formerKey: "fm-1",
        kind: "FORMER_MEMBER",
        userId: null,
      },
      today: "2026-12-24",
      truncated: true,
    });

    expect(result.items[0]).toMatchObject({
      daysEarly: 1,
      relation: "IN_PLACE_OF",
    });
    expect(result.items[1]).toMatchObject({
      daysEarly: null,
      relation: "OWN",
      skipReason: "Away",
      state: "SKIPPED",
    });
    expect(result.people["user-3"]).toEqual({ kind: "MEMBER", name: null });
    expect(result.person).toMatchObject({ fairShare: 53, userKey: "fm-1" });
    expect(result.period).not.toHaveProperty("range");
    expect(result.truncated).toBe(true);
    expect(result.counts.covered).toBe(1);
  });
});

describe("RoutineReportModel with sparse payloads (spec 183)", () => {
  it("SHOULD fill the defaults of every list of the report", () => {
    const result = RoutineReportModel.toReport({
      highlights: { alerts: [{}], mostMissed: [{}], streaks: [{}] },
      owners: [{ id: "o-1", type: "USER" }, { id: "o-2" }],
      people: [{}, { kind: "VIEWER", userId: "u-1" }],
      routines: [{ id: "r-1", owner: { type: "USER" } }, { id: "r-2" }],
      series: [{ from: "2026-12-01", to: "2026-12-06" }],
    });

    expect(result.highlights.alerts[0]).toMatchObject({
      count: 0,
      endedState: null,
      name: "",
    });
    expect(result.highlights.mostMissed[0]).toEqual({
      missed: 0,
      name: "",
      routineId: "",
      taskId: "",
    });
    expect(result.highlights.streaks[0]).toEqual({
      capped: false,
      length: 0,
      name: "",
      routineId: "",
      taskId: "",
      unit: "OCCURRENCE",
    });
    expect(result.owners.map((owner) => owner.type)).toEqual([
      OwnerType.USER,
      OwnerType.FAMILY,
    ]);
    expect(result.people[0]).toMatchObject({
      done: 0,
      kind: "MEMBER",
      name: null,
      userKey: "",
    });
    expect(result.people[1]).toMatchObject({ kind: "VIEWER", userKey: "u-1" });
    expect(result.routines[0].owner).toEqual({ id: "", type: OwnerType.USER });
    expect(result.routines[1]).toMatchObject({
      archived: false,
      color: "",
      done: 0,
      owner: { id: "", type: OwnerType.FAMILY },
    });
    expect(result.series[0]).toMatchObject({
      done: 0,
      future: false,
      missed: 0,
    });
    expect(result.overview).toMatchObject({
      done: 0,
      rate: null,
      rateDelta: null,
    });
    expect(result.unowned).toBeNull();
    expect(result.timeZone).toBeUndefined();
  });

  it("SHOULD fill the defaults of the person report, its items AND its people", () => {
    const result = RoutineReportModel.toPersonReport({
      items: [{ dueDate: "2026-12-01", relation: "BOGUS", taskId: "t-1" }],
      people: { "u-1": { kind: "VIEWER" }, "u-2": {} },
    });

    expect(result.counts).toEqual({
      all: 0,
      covered: 0,
      missed: 0,
      skipped: 0,
    });
    expect(result.items[0]).toMatchObject({
      relation: "OWN",
      routineColor: "",
      routineIcon: "",
      routineId: "",
      routineName: "",
      state: "DONE",
      taskName: "",
    });
    expect(result.people).toEqual({
      "u-1": { kind: "VIEWER", name: null },
      "u-2": { kind: "MEMBER", name: null },
    });
    expect(result.person.fairShare).toBeNull();
    expect(result.truncated).toBe(false);
  });
});
