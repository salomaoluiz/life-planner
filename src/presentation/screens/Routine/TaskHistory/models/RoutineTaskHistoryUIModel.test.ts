import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  contextFixture,
  dayFixture,
  historyFixture,
  KIM,
  markFixture,
  ME,
  modelFixture,
  SAM,
  tPt,
} from "../mocks/history.mocks";
import RoutineTaskHistoryUIModel from "./RoutineTaskHistoryUIModel";

describe("the numbers (spec 182 FR 23)", () => {
  it("SHOULD read the streak, the record, the rate AND the counts of the example", () => {
    const model = modelFixture();

    expect(model.streak).toEqual({
      caption: "times done in a row, since Wed Dec 16",
      title: "Current streak",
      value: "4",
    });
    expect(model.record).toEqual({
      caption: "from Fri Nov 6 to Fri Dec 11",
      title: "Record (12 months)",
      value: "14",
    });
    expect(model.rate).toEqual({
      caption: "11 of 12 closed times",
      title: "Completion · 30 days",
      value: "92%",
    });
    expect(model.counts.map((row) => row.value)).toEqual(["11", "1", "1"]);
    expect(model.counts[2].tone).toBe("expense");
  });

  it("SHOULD say the record is the current one WHEN both runs are the same", () => {
    const history = historyFixture();
    const stats = history.stats!;
    const model = new RoutineTaskHistoryUIModel(
      {
        ...history,
        stats: {
          ...stats,
          record: {
            capped: false,
            from: "2026-12-16",
            length: 4,
            to: "2026-12-24",
          },
        },
      },
      contextFixture(),
    );

    expect(model.record.caption).toBe("the current one");
  });

  it("SHOULD show 12 months+ WHEN capped AND 0 with the miss date WHEN broken", () => {
    const stats = historyFixture().stats!;
    const capped = new RoutineTaskHistoryUIModel(
      {
        ...historyFixture(),
        stats: { ...stats, streak: { ...stats.streak, capped: true } },
      },
      contextFixture(),
    );
    const broken = new RoutineTaskHistoryUIModel(
      {
        ...historyFixture(),
        stats: {
          ...stats,
          streak: {
            brokenOn: "2026-12-21",
            capped: false,
            current: 0,
            since: null,
          },
        },
      },
      contextFixture(),
    );

    expect(capped.streak.value).toBe("12 months+");
    expect(broken.streak).toMatchObject({
      caption: "Missed on Mon Dec 21",
      value: "0",
    });
  });

  it("SHOULD show a dash AND No closed time yet WHEN the rate is null", () => {
    const stats = historyFixture().stats!;
    const model = new RoutineTaskHistoryUIModel(
      {
        ...historyFixture(),
        stats: {
          ...stats,
          closedInLookback: 0,
          period: { ...stats.period, done: 0, missed: 0, rate: null },
        },
      },
      contextFixture(),
    );

    expect(model.rate).toMatchObject({
      caption: "No closed time yet",
      value: "—",
    });
    expect(model.emptyNote).toBe(true);
  });

  it("SHOULD use the weeks wording AND the since label for a TIMES_PER_WEEK task cut by the schedule change", () => {
    const stats = historyFixture().stats!;
    const model = new RoutineTaskHistoryUIModel(
      {
        ...historyFixture(),
        countFrom: "2026-12-10",
        stats: {
          ...stats,
          period: { ...stats.period, cutByCountFrom: true, unit: "WEEK" },
        },
      },
      contextFixture(),
    );

    expect(model.rate.caption).toBe("11 of 12 weeks on goal");
    expect(model.rate.title).toBe("Completion · since Dec 10");
    expect(model.streak.caption).toBe(
      "weeks in a row on goal, since Wed Dec 16",
    );
  });

  it("SHOULD hide the numbers AND say the status of a ONCE task", () => {
    const once = modelFixture({
      days: [dayFixture("2026-12-23", { state: "OVERDUE" })],
      stats: null,
    });

    expect(once.hasStats).toBe(false);
    expect(once.onceStatus).toBe("Overdue · 1 day ago");
    expect(
      modelFixture({
        days: [
          dayFixture("2026-12-23", { mark: markFixture(), state: "DONE" }),
        ],
        stats: null,
      }).onceStatus,
    ).toBe("Done on Dec 22");
    expect(
      modelFixture({ days: [dayFixture("2026-12-30")], stats: null })
        .onceStatus,
    ).toBe("Planned for Dec 30");
  });

  it("SHOULD show the notice only WHEN the schedule changed on or after the start", () => {
    expect(modelFixture().scheduleNotice).toBeNull();

    const changed = modelFixture({
      task: { ...historyFixture().task, scheduleChangedOn: "2026-12-10" },
    });

    expect(changed.scheduleNotice?.title).toBe("Schedule changed on Dec 10");
  });
});

describe("the calendar (FR 18-19)", () => {
  it("SHOULD give each day its look, short label AND accessible label", () => {
    const model = modelFixture();

    expect(model.cell("2026-12-22")).toMatchObject({
      look: "done",
      short: "Done",
    });
    expect(model.cell("2026-12-18").look).toBe("ahead");
    expect(model.cell("2026-12-20").look).toBe("skipped");
    expect(model.cell("2026-12-21").look).toBe("missed");
    expect(model.cell("2026-12-23").look).toBe("overdue");
    expect(model.cell("2026-12-24").look).toBe("planned");
    expect(model.cell("2026-12-08")).toMatchObject({
      look: "off",
      selectable: true,
    });
    expect(model.cell("2026-12-02")).toMatchObject({
      accessibilityLabel: "Wed Dec 2, not due",
      look: "none",
      selectable: false,
    });
    expect(model.cell("2026-12-19").accessibilityLabel).toBe(
      "Sat Dec 19, Done by You in place of Kim",
    );
  });

  it("SHOULD disable the arrows at the ends of the range AND step one month", () => {
    const model = modelFixture();

    expect(model.nextDisabled).toBe(true);
    expect(model.prevDisabled).toBe(false);
    expect(model.prevMonth).toBe("2026-11");
    expect(model.nextMonth).toBe("2027-01");
    expect(modelFixture({ month: "2025-12" }).prevDisabled).toBe(true);
  });

  it("SHOULD title the month in the language AND list Monday-first weekdays", () => {
    expect(modelFixture().calendarTitle).toBe("December 2026");
    expect(
      modelFixture({}, { languageTag: "pt-BR", t: tPt }).calendarTitle,
    ).toBe("Dezembro de 2026");
    expect(modelFixture().weekdayLabels).toEqual([
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ]);
  });

  it("SHOULD preselect the newest closed day", () => {
    expect(modelFixture().newestClosedDate).toBe("2026-12-22");
  });
});

describe("the day detail (FR 20)", () => {
  it("SHOULD say who did it, in place of whom, who marked it AND when", () => {
    const detail = modelFixture().dayDetail("2026-12-19");

    expect(detail).toMatchObject({
      doer: { initial: "Y", name: "You" },
      inPlaceOf: "in place of Kim",
      title: "Done",
      titleTone: "income",
    });
    expect(detail?.lines[0]).toBe("Done by You");
    expect(detail?.lines[1]).toBe("Marked Tue Dec 22 at 19:42 by You");
  });

  it("SHOULD name other people AND show Done ahead with the plural", () => {
    const detail = modelFixture().dayDetail("2026-12-18");

    expect(detail?.title).toBe("Done (ahead)");
    expect(detail?.lines).toEqual([
      "Done by Sam",
      "Done 1 day before",
      "Marked Thu Dec 17 at 19:10 by Sam",
    ]);

    const two = modelFixture({
      days: [
        dayFixture("2026-12-18", {
          daysEarly: 2,
          mark: markFixture({ doneOn: "2026-12-16" }),
          state: "DONE",
        }),
      ],
    }).dayDetail("2026-12-18");

    expect(two?.lines).toContain("Done 2 days before");
  });

  it("SHOULD say the skip reason AND that it does not break the streak", () => {
    const detail = modelFixture().dayDetail("2026-12-20");

    expect(detail?.lines[0]).toBe("Skipped by You · reason: Traveling");
    expect(detail?.lines).toContain(
      "Does not count in the %, does not break the streak",
    );
    expect(detail?.titleTone).toBe("neutral");
  });

  it("SHOULD add the free text of a skip to the reason", () => {
    const model = modelFixture({
      days: [
        dayFixture("2026-12-20", {
          mark: markFixture({
            skipReason: "Sick",
            skipReasonKey: "NO_TIME",
            status: "SKIPPED",
          }),
          state: "SKIPPED",
        }),
      ],
    });

    expect(model.dayDetail("2026-12-20")?.lines[0]).toBe(
      "Skipped by You · reason: No time · Sick",
    );
  });

  it("SHOULD say nobody marked a missed one AND that it is out of the window", () => {
    const detail = modelFixture().dayDetail("2026-12-21");

    expect(detail?.lines[0]).toBe("It was Kim's turn. Nobody marked it");
    expect(detail?.lines[1]).toBe(
      "Broke the streak. Outside the 7-day window: read only",
    );
    expect(detail?.titleTone).toBe("expense");
  });

  it("SHOULD offer the actions the API allows AND the window note", () => {
    const model = modelFixture();

    expect(model.dayDetail("2026-12-22")).toMatchObject({
      canMarkDone: false,
      canSkip: false,
      canUndo: true,
      windowNote: "Undo and fixes only within the 7-day window",
    });
    expect(model.dayDetail("2026-12-23")).toMatchObject({
      canMarkDone: true,
      canSkip: true,
      canUndo: false,
    });
    expect(model.dayDetail("2026-12-24")?.lines[0]).toBe(
      "Not yet · Sam's turn",
    );
  });

  it("SHOULD offer no action on a read-only task", () => {
    const model = modelFixture({
      task: {
        ...historyFixture().task,
        archivedAt: "2026-12-01T00:00:00Z",
        archivedOn: "2026-12-01",
      },
    });

    expect(model.readOnly).toBe(true);
    expect(model.dayDetail("2026-12-23")).toMatchObject({
      canMarkDone: false,
      canSkip: false,
      readOnlyNote: "Archived: read only.",
    });
    expect(model.archivedTag).toBe("Archived on Dec 1");
  });

  it("SHOULD say off schedule AND before the schedule change", () => {
    const model = modelFixture({
      task: { ...historyFixture().task, scheduleChangedOn: "2026-12-10" },
    });

    expect(model.dayDetail("2026-12-08")).toMatchObject({
      title: "Off schedule",
      titleTone: "neutral",
    });
    expect(model.dayDetail("2026-12-08")?.lines[0]).toBe(
      "Before the schedule change on Dec 10",
    );
    expect(
      modelFixture({
        days: [
          dayFixture("2026-12-08", {
            kind: "OFF_SCHEDULE",
            reason: "NOT_DUE",
            state: "DONE",
          }),
        ],
      }).dayDetail("2026-12-08")?.lines[0],
    ).toBe("Off schedule: the task is not due on this day anymore");
  });

  it("SHOULD be null for a day with no entry", () => {
    expect(modelFixture().dayDetail("2026-12-02")).toBeNull();
  });
});

describe("who did it (FR 17)", () => {
  it("SHOULD list the doers with the viewer as You, a bar relative to the largest AND the covered line", () => {
    const model = modelFixture();

    expect(
      model.doers.map((doer) => [doer.name, doer.count, doer.ratio]),
    ).toEqual([
      ["You", 5, 1],
      ["Sam", 3, 0.6],
      ["Former member", 1, 0.2],
    ]);
    expect(model.doers[0]).toMatchObject({ initial: "Y", tone: "accent" });
    expect(model.coveredLine).toBe("1 time done in someone else's place");
  });

  it("SHOULD call a person who left the family a Former member", () => {
    const model = modelFixture({}, { joinedIds: new Set([ME]) });

    expect(model.doers[1].name).toBe("Former member");
    expect(model.dayDetail("2026-12-18")?.lines[0]).toBe(
      "Done by Former member",
    );
  });

  it("SHOULD call an id the API does not know a Former member", () => {
    const model = modelFixture({
      days: [
        dayFixture("2026-12-19", {
          mark: markFixture({ doneById: "ghost" }),
          state: "DONE",
        }),
      ],
    });

    expect(model.dayDetail("2026-12-19")?.lines[0]).toBe(
      "Done by Former member",
    );
  });

  it("SHOULD give a personal routine no doers", () => {
    const model = modelFixture({
      stats: { ...historyFixture().stats!, coveredCount: null, doers: null },
    });

    expect(model.doers).toEqual([]);
    expect(model.coveredLine).toBeNull();
  });
});

it("SHOULD read the summary line with the rotation by name", () => {
  const task = {
    ...historyFixture().task,
    assignmentMode: "ROTATION" as const,
    rotation: {
      anchorDate: "2026-09-01",
      anchorPosition: 0,
      memberIds: [ME, SAM, KIM],
      unit: "OCCURRENCE" as const,
    },
  };

  expect(modelFixture({ task }).summaryLine).toBe(
    "Every day · 20:00 · rotation each occurrence: You, Sam, Kim",
  );
  expect(modelFixture().summaryLine).toBe(
    "Every day · 20:00 · Assigned to You, Sam",
  );
});

it("SHOULD read the same history in pt-BR", () => {
  const model = modelFixture({}, { languageTag: "pt-BR", t: tPt });

  expect(model.rate.title).toBe("Cumprimento · 30 dias");
  expect(model.dayDetail("2026-12-22")?.title).toBe("Feita");
  expect(model.kicker).toBe("House · Histórico");
});

it("SHOULD have no once status WHEN there are numbers AND no period label WHEN there are none", () => {
  expect(modelFixture().onceStatus).toBeNull();

  const once = modelFixture({ days: [dayFixture("2026-12-30")], stats: null });

  expect(once.periodLabel).toBe("");
});

it("SHOULD keep the base summary for a personal routine", () => {
  const routine = historyFixture().routine;
  const model = modelFixture({
    routine: { ...routine, owner: { ...routine.owner, type: OwnerType.USER } },
  });

  expect(model.summaryLine).toBe("Every day · 20:00");
});

describe("the gaps of the payload", () => {
  it("SHOULD read zeros WHEN a task has no stats", () => {
    const model = modelFixture({
      days: [dayFixture("2026-12-30")],
      stats: null,
    });

    expect(model.counts.map((row) => row.value)).toEqual(["0", "0", "0"]);
    expect(model.streak.value).toBe("0");
    expect(model.record.value).toBe("0");
    expect(model.rate.value).toBeDefined();
    expect(model.emptyNote).toBe(false);
  });

  it("SHOULD read a skipped ONCE task AND one with no entry", () => {
    expect(
      modelFixture({
        days: [
          dayFixture("2026-12-23", {
            mark: markFixture({ status: "SKIPPED" }),
            state: "SKIPPED",
          }),
        ],
        stats: null,
      }).onceStatus,
    ).toBe("Skipped on Dec 22");
    expect(
      modelFixture({
        days: [dayFixture("2026-12-23", { state: "SKIPPED" })],
        stats: null,
      }).onceStatus,
    ).toBe("Skipped on Dec 23");
    expect(modelFixture({ days: [], stats: null }).onceStatus).toBe(
      "Planned for Sep 1",
    );
  });

  it("SHOULD say any member WHEN nobody is assigned", () => {
    const task = { ...historyFixture().task, assigneeIds: [] };

    expect(modelFixture({ task }).summaryLine).toContain("Any member");
  });

  it("SHOULD name who skipped by the marker WHEN the doer is unknown, with the free text only", () => {
    const model = modelFixture({
      days: [
        dayFixture("2026-12-20", {
          mark: markFixture({
            doneById: null,
            markedById: SAM,
            skipReason: "Sick",
            status: "SKIPPED",
          }),
          state: "SKIPPED",
        }),
        dayFixture("2026-12-19", {
          mark: markFixture({
            doneById: null,
            markedById: SAM,
            status: "SKIPPED",
          }),
          state: "SKIPPED",
        }),
      ],
    });

    expect(model.dayDetail("2026-12-20")?.lines.join(" ")).toContain("Sick");
    expect(model.dayDetail("2026-12-20")?.lines.join(" ")).toContain("Sam");
    expect(model.dayDetail("2026-12-19")?.lines.join(" ")).toContain("Sam");
  });

  it("SHOULD format the mark time in UTC WHEN the time zone is missing", () => {
    const model = modelFixture({ timeZone: "" });

    expect(model.dayDetail("2026-12-22")?.lines.join(" ")).toContain("22:42");
  });
});

describe("goal tasks (spec 191 FR 19)", () => {
  function goalModel(
    days: Parameters<typeof dayFixture>[1][],
    dates: string[],
    patch: Partial<ReturnType<typeof historyFixture>> = {},
  ) {
    return new RoutineTaskHistoryUIModel(
      historyFixture({
        days: dates.map((date, index) => dayFixture(date, days[index])),
        ...patch,
      }),
      contextFixture(),
    );
  }

  function goalOf(total: number) {
    return { goal: { goal: 8, step: 1, total, unit: "GLASSES" as const } };
  }

  it("SHOULD show the total of the day: green at the goal, amber below it, grey 0 without entries, P when skipped", () => {
    const model = goalModel(
      [
        { ...goalOf(8), state: "DONE" },
        { ...goalOf(5), state: "OVERDUE" },
        { ...goalOf(0), state: "MISSED" },
        { ...goalOf(8), state: "SKIPPED" },
      ],
      ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"],
    );

    expect(model.cell("2026-12-20")).toMatchObject({
      look: "done",
      short: "8",
    });
    expect(model.cell("2026-12-21")).toMatchObject({
      look: "overdue",
      short: "5",
    });
    expect(model.cell("2026-12-22")).toMatchObject({
      look: "skipped",
      short: "0",
    });
    expect(model.cell("2026-12-23")).toMatchObject({
      look: "skipped",
      short: "S",
    });
  });

  it("SHOULD keep today in progress with its quantity", () => {
    const model = goalModel([{ ...goalOf(3) }], ["2026-12-24"]);

    expect(model.cell("2026-12-24")).toMatchObject({
      look: "planned",
      short: "3",
    });
  });

  it("SHOULD put the progress on the day detail AND allow the entries inside the 7 day window", () => {
    const model = goalModel(
      [
        { ...goalOf(5), state: "OVERDUE" },
        { ...goalOf(5), state: "OVERDUE" },
      ],
      ["2026-12-21", "2026-12-10"],
    );
    const near = model.dayDetail("2026-12-21");
    const far = model.dayDetail("2026-12-10");

    expect(near?.lines[0]).toBe("5 of 8 glasses");
    expect(near?.goal).toEqual({ canLog: true, step: 1 });
    expect(far?.goal?.canLog).toBe(false);
  });

  it("SHOULD NOT offer Mark done OR the undo of the own done mark on a goal day", () => {
    const model = goalModel(
      [
        {
          ...goalOf(8),
          actions: ["MARK_DONE", "SKIP", "UNDO"],
          mark: markFixture({ doneOn: "2026-12-21" }),
          state: "DONE",
        },
      ],
      ["2026-12-21"],
    );
    const detail = model.dayDetail("2026-12-21");

    expect(detail?.canMarkDone).toBe(false);
    expect(detail?.canUndo).toBe(false);
    expect(detail?.canSkip).toBe(true);
  });

  it("SHOULD give the chart its series AND the unit of the last stored day", () => {
    const series = {
      average: 7.1,
      currentGoal: 8,
      days: [{ date: "2026-12-23", goal: 8, total: 6 }],
    };
    const model = goalModel(
      [{ ...goalOf(6), state: "OVERDUE" }],
      ["2026-12-23"],
      {
        goalSeries: series,
      },
    );

    expect(model.goalChart).toEqual({
      series,
      unit: { unit: "GLASSES", unitLabel: undefined },
    });
    expect(modelFixture().goalChart).toBeNull();
  });
});
