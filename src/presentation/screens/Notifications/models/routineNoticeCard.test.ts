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
