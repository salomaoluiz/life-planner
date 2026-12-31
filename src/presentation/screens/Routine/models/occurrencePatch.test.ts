import {
  RoutineDay,
  RoutineOccurrence,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import {
  buildOverdue,
  OVERDUE_ME,
  OVERDUE_SAM,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";

import { applyMarkToDay, applyMarkToOverdue } from "./occurrencePatch";

const clock = { minutes: 9 * 60, today: "2026-12-21" };

function dayOf(overrides: Partial<RoutineDay> = {}): RoutineDay {
  return {
    date: "2026-12-21",
    items: [occurrence()],
    previous: [],
    previousTotal: 0,
    rooms: [],
    routines: {},
    summary: {
      done: 0,
      due: 1,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    today: "2026-12-21",
    upcoming: [],
    weekGoals: [],
    ...overrides,
  };
}

function mark(status: "DONE" | "SKIPPED" = "DONE"): RoutineTaskMark {
  return {
    doneById: "u-1",
    doneOn: "2026-12-21",
    id: "m-1",
    markedAt: "2026-12-21T12:00:00Z",
    markedById: "u-1",
    note: null,
    skipReason: null,
    skipReasonKey: null,
    status,
    turnUserId: null,
    weight: null,
  };
}

function occurrence(
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  return {
    canRequest: false,
    dueDate: "2026-12-21",
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: null,
    request: null,
    roomId: null,
    routineId: "r-1",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: ["u-1", "u-2"],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: "Dishes",
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "EXACT", time: "20:00" },
      weight: 2,
    },
    taskId: "t-1",
    turnUserId: null,
    week: null,
    ...overrides,
  };
}

const target = { dueDate: "2026-12-21", taskId: "t-1" };

it("SHOULD mark the occurrence AND recount the summary", () => {
  const day = applyMarkToDay(dayOf(), target, mark(), clock);

  expect(day.items[0]).toMatchObject({ mark: mark(), state: "DONE" });
  expect(day.summary).toEqual({
    done: 1,
    due: 1,
    incomingRequests: 0,
    maintenanceOverdue: 0,
    myOverdue: 0,
    skipped: 0,
  });
});

it("SHOULD count a skipped occurrence out of the due ones", () => {
  const day = applyMarkToDay(dayOf(), target, mark("SKIPPED"), clock);

  expect(day.summary).toEqual({
    done: 0,
    due: 0,
    incomingRequests: 0,
    maintenanceOverdue: 0,
    myOverdue: 0,
    skipped: 1,
  });
});

it("SHOULD return an overdue state when a mark of a past day is undone", () => {
  const past = { dueDate: "2026-12-19", taskId: "t-1" };
  const day = applyMarkToDay(
    dayOf({
      items: [],
      previous: [occurrence({ dueDate: "2026-12-19", mark: mark() })],
    }),
    past,
    null,
    clock,
  );

  expect(day.previous[0]).toMatchObject({ mark: null, state: "OVERDUE" });
});

it("SHOULD leave the other occurrences untouched", () => {
  const other = occurrence({ taskId: "t-2" });
  const day = applyMarkToDay(
    dayOf({ items: [occurrence(), other] }),
    target,
    mark(),
    clock,
  );

  expect(day.items[1]).toEqual(other);
});

it("SHOULD patch the occurrence in the next days list too", () => {
  const ahead = { dueDate: "2026-12-23", taskId: "t-1" };
  const day = applyMarkToDay(
    dayOf({ upcoming: [occurrence({ dueDate: "2026-12-23" })] }),
    ahead,
    mark(),
    clock,
  );

  expect(day.upcoming[0]).toMatchObject({ state: "DONE" });
});

describe("TIMES_PER_WEEK", () => {
  const weekly = occurrence({
    task: {
      assigneeIds: [],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "TIMES_PER_WEEK",
      name: "Run",
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "ANY" },
      weight: 2,
    },
    week: { done: 1, target: 2 },
  });

  it("SHOULD add one to the week counter on done AND remove it on undo", () => {
    const done = applyMarkToDay(
      dayOf({ items: [weekly] }),
      target,
      mark(),
      clock,
    );

    expect(done.items[0].week).toEqual({ done: 2, target: 2 });

    const undone = applyMarkToDay(done, target, null, clock);

    expect(undone.items[0].week).toEqual({ done: 1, target: 2 });
  });

  it("SHOULD not count a skip toward the target", () => {
    const day = applyMarkToDay(
      dayOf({ items: [weekly] }),
      target,
      mark("SKIPPED"),
      clock,
    );

    expect(day.items[0].week).toEqual({ done: 1, target: 2 });
  });

  it("SHOULD bring a week goal back to the day items on undo", () => {
    const goal = occurrence({
      canRequest: false,
      dueDate: "2026-12-20",
      maintenance: false,
      mark: mark(),
      state: "DONE",
      task: weekly.task,
      week: { done: 2, target: 2 },
    });
    const day = applyMarkToDay(
      dayOf({ items: [], weekGoals: [goal] }),
      { dueDate: "2026-12-20", taskId: "t-1" },
      null,
      clock,
    );

    expect(day.weekGoals).toEqual([]);
    expect(day.items).toHaveLength(1);
    expect(day.items[0]).toMatchObject({
      canRequest: false,
      dueDate: "2026-12-21",
      maintenance: false,
      mark: null,
      state: "PENDING",
      week: { done: 1, target: 2 },
    });
  });
});

it("SHOULD keep the turn of the occurrence AND of the mark WHEN a rotation occurrence is marked or undone (spec 175)", () => {
  const rotating = occurrence({ turnUserId: "u-2" });
  const done = applyMarkToDay(
    dayOf({ items: [rotating] }),
    target,
    { ...mark(), turnUserId: "u-2" },
    clock,
  );

  expect(done.items[0]).toMatchObject({
    mark: { turnUserId: "u-2" },
    turnUserId: "u-2",
  });

  const undone = applyMarkToDay(done, target, null, clock);

  expect(undone.items[0]).toMatchObject({ mark: null, turnUserId: "u-2" });
});

describe("applyMarkToOverdue (spec 179)", () => {
  const target = { dueDate: "2026-12-20", taskId: "t-mine" };

  function overdueOf() {
    return buildOverdue({
      counts: {
        byUser: { [OVERDUE_SAM]: 1 },
        mine: 1,
        missed: 1,
        total: 2,
        unassigned: 0,
      },
      missed: [overdueItem("t-missed", "2026-12-19", { state: "MISSED" })],
      overdue: [
        overdueItem("t-mine", "2026-12-20"),
        overdueItem("t-sam", "2026-12-21", { ownerUserId: OVERDUE_SAM }),
      ],
    });
  }

  it("SHOULD take a marked item out AND follow the counts", () => {
    const result = applyMarkToOverdue(overdueOf(), target, mark(), OVERDUE_ME);

    expect(result.overdue.map((item) => item.taskId)).toEqual(["t-sam"]);
    expect(result.counts).toMatchObject({ mine: 0, total: 1 });
    expect(result.counts.byUser[OVERDUE_SAM]).toBe(1);
  });

  it("SHOULD decrement the person count WHEN someone else's item is marked", () => {
    const result = applyMarkToOverdue(
      overdueOf(),
      { dueDate: "2026-12-21", taskId: "t-sam" },
      mark("SKIPPED"),
      OVERDUE_ME,
    );

    expect(result.counts.byUser[OVERDUE_SAM]).toBe(0);
    expect(result.counts.total).toBe(1);
    expect(result.counts.mine).toBe(1);
  });

  it("SHOULD take a missed item out of the missed list", () => {
    const result = applyMarkToOverdue(
      overdueOf(),
      { dueDate: "2026-12-19", taskId: "t-missed" },
      mark(),
      OVERDUE_ME,
    );

    expect(result.missed).toEqual([]);
    expect(result.counts).toMatchObject({ missed: 0, total: 2 });
  });

  it("SHOULD leave the read alone on an undo OR an unknown target", () => {
    const base = overdueOf();

    expect(applyMarkToOverdue(base, target, null, OVERDUE_ME)).toBe(base);
    expect(
      applyMarkToOverdue(
        base,
        { dueDate: "2026-01-01", taskId: "nope" },
        mark(),
        OVERDUE_ME,
      ),
    ).toBe(base);
  });

  it("SHOULD follow the unassigned count WHEN an item with no owner is marked, but not a personal one", () => {
    const base = buildOverdue({
      counts: { byUser: {}, mine: 1, missed: 0, total: 2, unassigned: 1 },
      overdue: [
        overdueItem("t-none", "2026-12-20", { ownerUserId: null }),
        overdueItem("t-personal", "2026-12-21", {
          ownerUserId: null,
          routineId: "routine-personal",
        }),
      ],
    });
    const none = applyMarkToOverdue(
      base,
      { dueDate: "2026-12-20", taskId: "t-none" },
      mark(),
      OVERDUE_ME,
    );
    const personal = applyMarkToOverdue(
      base,
      { dueDate: "2026-12-21", taskId: "t-personal" },
      mark(),
      OVERDUE_ME,
    );

    expect(none.counts).toMatchObject({ mine: 1, total: 1, unassigned: 0 });
    expect(personal.counts).toMatchObject({ mine: 0, total: 1, unassigned: 1 });
  });
});
