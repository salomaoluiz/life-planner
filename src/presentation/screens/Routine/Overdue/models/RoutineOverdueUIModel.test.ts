import { groupRoutineOverdue } from "@domain/services/routine/groupRoutineOverdue";
import {
  buildOverdue,
  OVERDUE_ME,
  OVERDUE_SAM,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";

import {
  ageOf,
  OverdueContext,
  overdueToDay,
  toAlertUI,
  toGroupUI,
  toMissedUI,
  toOverdueRowUI,
} from "./RoutineOverdueUIModel";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key) as never;

function ctxOf(overdue = buildOverdue()): OverdueContext {
  return {
    clock: { minutes: 600, today: "2026-12-24" },
    languageTag: "en-US",
    meId: OVERDUE_ME,
    members: new Map([
      [OVERDUE_ME, { name: "Me" }],
      [OVERDUE_SAM, { name: "Sam" }],
    ]),
    overdue,
    t,
  };
}

describe("ageOf", () => {
  it("SHOULD say yesterday, N days ago AND today", () => {
    expect(ageOf("2026-12-23", "2026-12-24", t)).toBe(
      "routines.overdue.age.yesterday",
    );
    expect(ageOf("2026-12-20", "2026-12-24", t)).toContain("age.days");
    expect(ageOf("2026-12-20", "2026-12-24", t)).toContain('"count":4');
    expect(ageOf("2026-12-24", "2026-12-24", t)).toBe(
      "routines.overdue.age.today",
    );
  });
});

describe("toOverdueRowUI", () => {
  it("SHOULD build the tag, the meta AND the deadline of the next time", () => {
    const item = overdueItem("a", "2026-12-23", {
      missedBy: "NEXT_OCCURRENCE",
      missedOn: "2026-12-25",
      name: "Water",
    });
    const row = toOverdueRowUI(
      item,
      [],
      ctxOf(buildOverdue({ overdue: [item] })),
    );

    expect(row.tag).toContain("routines.overdue.tag");
    expect(row.tag).toContain("age.yesterday");
    expect(row.tagShort).toBe("routines.overdue.age.yesterday");
    expect(row.deadline).toContain("routines.overdue.deadline.next");
    expect(row.deadlineShort).toContain("routines.overdue.deadlineShort.next");
    expect(row.meta).toContain("House");
    expect(row.meta).toContain("routines.overdue.meta.due");
    expect(row.alertLabel).toBeNull();
  });

  it("SHOULD use the 7 days deadline AND the once deadline", () => {
    const days = overdueItem("a", "2026-12-20", {
      missedBy: "DAYS_LIMIT",
      missedOn: "2026-12-27",
    });
    const once = overdueItem("o", "2026-12-01", {
      task: {
        ...overdueItem("o", "2026-12-01").task,
        frequencyKind: "ONCE",
      },
    });
    const ctx = ctxOf(buildOverdue({ overdue: [days, once] }));

    expect(toOverdueRowUI(days, [], ctx).deadline).toContain("deadline.days");
    const row = toOverdueRowUI(once, [], ctx);

    expect(row.deadline).toBe("routines.overdue.deadline.once");
    expect(row.meta).toContain("routines.overdue.meta.once");
  });

  it("SHOULD add the alert tag WHEN an alert covers the task", () => {
    const item = overdueItem("a", "2026-12-23");
    const row = toOverdueRowUI(
      item,
      [
        {
          count: 3,
          dueDates: [],
          routineId: "routine-family",
          taskId: "a",
          taskName: "a",
          userId: OVERDUE_SAM,
        },
      ],
      ctxOf(buildOverdue({ overdue: [item] })),
    );

    expect(row.alertLabel).toContain("routines.alert.line");
    expect(row.alertLabel).toContain("Sam");
  });

  it("SHOULD name the turn of a rotation AND hide the owner part of a personal routine", () => {
    const rotation = overdueItem("r", "2026-12-23", {
      ownerUserId: OVERDUE_SAM,
      task: {
        ...overdueItem("r", "2026-12-23").task,
        assignmentMode: "ROTATION",
      },
      turnUserId: OVERDUE_SAM,
    });
    const personal = overdueItem("p", "2026-12-23", {
      routineId: "routine-personal",
    });
    const ctx = ctxOf(buildOverdue({ overdue: [rotation, personal] }));

    expect(toOverdueRowUI(rotation, [], ctx).meta).toContain("meta.turnOf");
    expect(toOverdueRowUI(personal, [], ctx).meta).not.toContain("turnOf");
  });
});

describe("groups, missed AND alerts", () => {
  it("SHOULD say how many are overdue in a group", () => {
    const ctx = ctxOf();
    const one = toGroupUI(
      { items: [overdueItem("a", "2026-12-23")], key: OVERDUE_ME },
      ctx,
    );
    const many = toGroupUI(
      {
        items: [overdueItem("a", "2026-12-23"), overdueItem("b", "2026-12-23")],
        key: "unassigned",
      },
      ctx,
    );

    expect(one.count).toBe("routines.overdue.group.countOne");
    expect(one.name).toBe("routines.today.you");
    expect(many.count).toContain("group.count");
    expect(many.neutral).toBe(true);
  });

  it("SHOULD build a missed row with its tag, dates AND the action dates", () => {
    const overdue = buildOverdue({
      missed: [
        overdueItem("d", "2026-12-21", { state: "MISSED" }),
        overdueItem("d", "2026-12-22", { state: "MISSED" }),
      ],
    });
    const grouped = groupRoutineOverdue({
      clock: { minutes: 600, today: "2026-12-24" },
      filterRoutineIds: [],
      meId: OVERDUE_ME,
      overdue,
      person: "all",
    });
    const missed = toMissedUI(grouped.missed[0], ctxOf(overdue));

    expect(missed.many).toBe(true);
    expect(missed.tag).toContain("tagMany");
    expect(missed.items.map((item) => item.dueDate)).toEqual([
      "2026-12-22",
      "2026-12-21",
    ]);
  });

  it("SHOULD build the alert line AND the dates oldest first", () => {
    const alert = toAlertUI(
      {
        count: 3,
        dueDates: ["2026-12-21", "2026-12-18", "2026-12-16"],
        routineId: "routine-family",
        taskId: "trash",
        taskName: "Trash",
        userId: OVERDUE_SAM,
      },
      ctxOf(),
    );

    expect(alert.line).toContain("routines.alert.line");
    expect(alert.name).toBe("Sam");
    expect(alert.taskName).toBe("Trash");
    expect(alert.dates.indexOf("16")).toBeLessThan(alert.dates.indexOf("21"));
  });

  it("SHOULD read the overdue as a day", () => {
    const item = overdueItem("a", "2026-12-23");
    const day = overdueToDay(buildOverdue({ overdue: [item] }));

    expect(day.items).toHaveLength(1);
    expect(day.today).toBe("2026-12-24");
  });
});
