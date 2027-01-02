import { NotificationSnapshot } from "@domain/entities/notification/NotificationEntity";

import { NoticeRow } from "./NoticeUIModel";
import { toRoutineCard } from "./routineNoticeCard";

function card(noticeRow: NoticeRow, viewerId?: string) {
  return toRoutineCard({
    languageTag: "en-US",
    row: noticeRow,
    t: t as never,
    viewerId,
  });
}

function row(
  items: {
    route?: string;
    snapshot: Partial<NotificationSnapshot>;
    type: string;
  }[],
  title = "title",
): NoticeRow {
  return {
    groups: [
      {
        items: items.map((item, index) => ({
          detail: "",
          dueLabel: "",
          key: `k-${index}`,
          label: String(item.snapshot.description ?? ""),
          route: item.route ?? "/routines/today?date=2026-12-24&task=t-1",
          snapshot: { description: "", ...item.snapshot },
          state: "DUE_TODAY",
          type: item.type,
        })),
        state: "DUE_TODAY",
      },
    ],
    id: "n-1",
    isReminder: false,
    isUnread: true,
    isUrgent: false,
    itemCount: items.length,
    routine: true,
    time: "20:00",
    title,
  } as unknown as NoticeRow;
}

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

describe("reminder", () => {
  const reminder = row([
    {
      snapshot: {
        description: "Trash",
        routineEvent: "REMINDER",
        routineName: "House",
        taskName: "Trash",
        timeOfDay: "20:00",
        whose: "MINE",
      },
      type: "ROUTINE_REMINDER",
    },
  ]);

  it("SHOULD be teal-toned with the time in the badge, the task as title AND the routine with whose in the body", () => {
    const result = card(reminder);

    expect(result.kind).toBe("REMINDER");
    expect(result.tone).toBe("income");
    expect(result.badge).toContain("badge.REMINDER");
    expect(result.badge).toContain("20:00");
    expect(result.title).toBe("Trash");
    expect(result.body).toBe(
      'House · notifications.routineNotice.whose.MINE {"name":""}',
    );
    expect(result.action).toBe("notifications.routineNotice.action.today");
    expect(result.actionRoute).toBe("/routines/today?date=2026-12-24&task=t-1");
  });

  it("SHOULD list every task of a grouped reminder", () => {
    const grouped = row(
      ["A", "B", "C"].map((name) => ({
        snapshot: {
          description: name,
          routineEvent: "REMINDER" as const,
          taskName: name,
          timeOfDay: "19:00",
        },
        type: "ROUTINE_REMINDER",
      })),
    );
    const result = card(grouped);

    expect(result.title).toContain("title.nowMany");
    expect(result.body).toBe("A · B · C");
  });
});

describe("overdue", () => {
  it("SHOULD be red-toned with the original time AND the overdue title", () => {
    const result = card(
      row([
        {
          snapshot: {
            description: "Trash",
            routineEvent: "LATE",
            routineName: "House",
            taskName: "Trash",
            timeOfDay: "20:00",
            whose: "ANY_MEMBER",
          },
          type: "ROUTINE_ALERT",
        },
      ]),
    );

    expect(result.kind).toBe("LATE");
    expect(result.tone).toBe("expense");
    expect(result.badge).toBe("notifications.routineNotice.badge.LATE");
    expect(result.title).toContain("title.lateOne");
    expect(result.body).toContain("body.late");
    expect(result.body).toContain("House");
  });
});

describe("turn alert", () => {
  const snapshot: Partial<NotificationSnapshot> = {
    description: "Trash",
    memberId: "u-2",
    memberName: "Pedro",
    missedDates: ["2026-12-21", "2026-12-18", "2026-12-16"],
    mode: "ROTATION",
    routineEvent: "TURN",
    routineName: "House",
    taskName: "Trash",
  };
  const turn = row([
    {
      route: "/routines/overdue?person=u-2",
      snapshot,
      type: "ROUTINE_ALERT",
    },
  ]);

  it("SHOULD name the person AND list the missed days for the others", () => {
    const result = card(turn, "u-1");

    expect(result.kind).toBe("TURN");
    expect(result.tone).toBe("warning");
    expect(result.title).toContain("turnOther");
    expect(result.title).toContain("Pedro");
    expect(result.body).toContain("Wed 16, Fri 18");
    expect(result.body).toContain("Mon 21");
    expect(result.action).toBe("notifications.routineNotice.action.overdue");
    expect(result.actionRoute).toBe("/routines/overdue?person=u-2");
  });

  it("SHOULD use the gentler copy for the person of the streak", () => {
    const result = card(turn, "u-2");

    expect(result.title).toContain("turnSelf");
    expect(result.body).toContain("body.turnHint");
  });
});

describe("summary", () => {
  it("SHOULD list the routine lines first AND the other items after", () => {
    const result = card(
      row(
        [
          {
            snapshot: {
              count: 5,
              labels: ["Meds 08:00", "Feed 19:00", "Trash 20:00"],
              more: 2,
              routineEvent: "DAY_TODAY",
              timed: 3,
            },
            type: "ROUTINE_DAY",
          },
          {
            snapshot: {
              count: 1,
              labels: ["Litter"],
              labelsLate: [0],
              routineEvent: "DAY_OVERDUE",
            },
            type: "ROUTINE_DAY",
          },
          { snapshot: { description: "Power bill" }, type: "FINANCE_BILL_DUE" },
        ],
        "Today: 1 due, 5 routine tasks",
      ),
    );
    const lines = result.body.split("\n");

    expect(result.kind).toBe("SUMMARY");
    expect(result.tone).toBe("accent");
    expect(result.title).toBe("Today: 1 due, 5 routine tasks");
    expect(lines[0]).toContain("summaryToday");
    expect(lines[0]).toContain("Meds 08:00, Feed 19:00, Trash 20:00");
    expect(lines[0]).toContain("andMore");
    expect(lines[1]).toContain("summaryOverdue");
    expect(lines[1]).toContain(
      "Litter: notifications.routineNotice.body.lastChance",
    );
    expect(lines[2]).toBe("Power bill");
    expect(result.action).toBe("notifications.routineNotice.action.summary");
  });
});

describe("fallbacks and branches", () => {
  function one(
    snapshot: Partial<NotificationSnapshot>,
    type = "ROUTINE_REMINDER",
    viewerId?: string,
  ) {
    return card(row([{ snapshot, type }]), viewerId);
  }

  it("SHOULD fall back to the row time, the description AND skip the whose WHEN personal or missing", () => {
    const none = one({ description: "Sweep" });
    const personal = one({
      description: "Sweep",
      routineName: "House",
      whose: "PERSONAL",
    });

    expect(none.kind).toBe("REMINDER");
    expect(none.badge).toContain("20:00");
    expect(none.title).toBe("Sweep");
    expect(none.body).toBe("");
    expect(personal.body).toBe("House");
  });

  it("SHOULD name the partner WHEN the task has several owners", () => {
    const result = one({
      description: "Sweep",
      partnerName: "Ana",
      whose: "SEVERAL",
    });

    expect(result.body).toContain("whose.SEVERAL");
    expect(result.body).toContain("Ana");
  });

  it("SHOULD use empty strings for a late reminder without time AND a single late title", () => {
    const result = one({ description: "Sweep", routineEvent: "LATE" }, "X");

    expect(result.kind).toBe("LATE");
    expect(result.body).toContain('"time":""');
    expect(result.title).toContain("lateOne");
  });

  it("SHOULD title a grouped late alert AND fall back to the description", () => {
    const result = card(
      row(
        ["A", "B"].map((name) => ({
          snapshot: {
            description: name,
            routineEvent: "LATE" as const,
          },
          type: "ROUTINE_ALERT",
        })),
      ),
    );

    expect(result.title).toContain("lateMany");
    expect(result.body).toBe("A · B");
  });

  it("SHOULD build a turn alert with no mode, no dates AND no viewer", () => {
    const result = one({
      description: "Trash",
      memberId: "u-2",
      routineEvent: "TURN",
    });

    expect(result.title).toContain("turnOther");
    expect(result.title).toContain('"count":3');
    expect(result.title).toContain('"name":""');
    expect(result.body).toBe("");
  });

  it("SHOULD use the snapshot count, the single date AND the self copy without mode", () => {
    const other = one({
      count: 4,
      description: "Trash",
      memberId: "u-2",
      missedDates: ["2026-12-21"],
      routineEvent: "TURN",
    });
    const self = one(
      {
        count: 4,
        description: "Trash",
        memberId: "u-2",
        routineEvent: "TURN",
      },
      "ROUTINE_ALERT",
      "u-2",
    );

    expect(other.body).toContain("Mon 21");
    expect(other.title).toContain('"count":1');
    expect(self.title).toContain('"count":4');
    expect(self.body).toBe(". notifications.routineNotice.body.turnHint");
  });

  it("SHOULD summarize without labels, counts or more AND label other routine items", () => {
    const result = card(
      row([
        { snapshot: { routineEvent: "DAY_TODAY" }, type: "ROUTINE_DAY" },
        { snapshot: { routineEvent: "DAY_OVERDUE" }, type: "ROUTINE_DAY" },
        {
          snapshot: { description: "Fed", routineEvent: "REMINDER" },
          type: "ROUTINE_REMINDER",
        },
      ]),
    );
    const lines = result.body.split("\n");

    expect(lines[0]).toContain('"count":0');
    expect(lines[0]).toContain('"timed":0');
    expect(lines[1]).toContain("summaryOverdue");
    expect(lines).toHaveLength(3);
  });

  it("SHOULD throw WHEN the row has no items to read", () => {
    const empty = { ...row([]), groups: [] } as unknown as NoticeRow;

    expect(() => card(empty)).toThrow();
  });
});

describe("goal tasks (spec 191)", () => {
  it("SHOULD lead the body of a reminder with the progress of the goal", () => {
    const result = card(
      row([
        {
          snapshot: {
            description: "Read",
            goal: { goal: 20, total: 12, unit: "PAGES" },
            routineEvent: "REMINDER",
            routineName: "Studies",
            taskName: "Read",
            timeOfDay: "21:00",
          },
          type: "ROUTINE_REMINDER",
        },
      ]),
    );

    expect(result.body).toContain(
      "notifications.routineNotice.body.goalProgress",
    );
    expect(result.body).toContain('"total":"12"');
    expect(result.body).toContain('"goal":"20"');
    expect(result.body).toContain("routines.goal.unit.PAGES_other");
  });

  it("SHOULD read a custom unit by its name AND leave out a unit it does not know", () => {
    const custom = card(
      row([
        {
          snapshot: {
            description: "Laps",
            goal: { goal: 3, total: 1, unit: "CUSTOM", unitLabel: "laps" },
            routineEvent: "REMINDER",
            taskName: "Laps",
          },
          type: "ROUTINE_REMINDER",
        },
      ]),
    );
    const unknown = card(
      row([
        {
          snapshot: {
            description: "Laps",
            goal: { goal: 3, total: 1, unit: "FUTURE" },
            routineEvent: "REMINDER",
            taskName: "Laps",
          },
          type: "ROUTINE_REMINDER",
        },
      ]),
    );

    expect(custom.body).toContain("laps");
    expect(unknown.body).not.toContain("goalProgress");
  });

  it("SHOULD add the habits line to the day summary", () => {
    const result = card(
      row([
        {
          snapshot: {
            count: 2,
            description: "Habits",
            labels: ["Water 8 glasses", "Read 20 pages"],
            more: 1,
            routineEvent: "DAY_HABITS",
          },
          type: "ROUTINE_DAY",
        },
      ]),
    );

    expect(result.kind).toBe("SUMMARY");
    expect(result.body).toContain(
      "notifications.routineNotice.body.habitsLine",
    );
    expect(result.body).toContain("Water 8 glasses, Read 20 pages");
  });
});
