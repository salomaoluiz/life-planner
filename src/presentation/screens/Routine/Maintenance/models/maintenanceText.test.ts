import { MaintenanceItem } from "@domain/entities/routine/RoutineMaintenanceEntities";

import { maintenanceFixture } from "../mocks/maintenance.fixtures";
import {
  formatDayMonth,
  frequencyText,
  lastCompactText,
  lastText,
  MaintenanceTextContext,
  metaText,
  nextCompactText,
  nextText,
  sectionCount,
  sectionLabel,
  sectionTitle,
} from "./maintenanceText";

function t(key: string, params?: Record<string, unknown>): string {
  return params ? `${key}|${JSON.stringify(params)}` : key;
}

const ctx: MaintenanceTextContext = {
  languageTag: "en-US",
  routineName: "Home",
  t: t as never,
  today: "2026-12-24",
};

function item(overrides: Partial<MaintenanceItem> = {}): MaintenanceItem {
  return { ...maintenanceFixture().sections.overdue[0], ...overrides };
}

describe("formatDayMonth", () => {
  it("SHOULD format the day and the month in the order of the language", () => {
    expect(formatDayMonth("2026-08-12", "en-US")).toBe("08/12");
    expect(formatDayMonth("2026-08-12", "pt-BR")).toBe("12/08");
  });
});

describe("frequencyText", () => {
  it("SHOULD say every month WHEN the interval is 1", () => {
    expect(
      frequencyText(
        { frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" } },
        ctx,
      ),
    ).toBe("routines.maintenance.every.month");
  });

  it("SHOULD count the unit WHEN the interval is more than 1", () => {
    expect(
      frequencyText(
        {
          frequency: {
            interval: 3,
            kind: "INTERVAL",
            unit: "WEEK",
            weekdays: [],
          },
        },
        ctx,
      ),
    ).toBe('routines.maintenance.every.weeks|{"count":3}');
  });

  it("SHOULD use the task summary WHEN the kind is not an interval", () => {
    expect(
      frequencyText(
        { frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 } },
        ctx,
      ),
    ).toContain("routines.summary.timesPerWeek");
  });
});

describe("lastCompactText", () => {
  it("SHOULD say never WHEN nothing was done", () => {
    expect(lastCompactText(item({ lastDone: null }), ctx)).toBe(
      "routines.maintenance.never",
    );
  });

  it("SHOULD add the name WHEN someone did it", () => {
    expect(lastCompactText(item(), ctx)).toContain("lastCompactBy");
  });

  it("SHOULD show only the date WHEN nobody is named", () => {
    const text = lastCompactText(
      item({
        lastDone: {
          daysAgo: 3,
          doneById: null,
          doneByName: null,
          doneOn: "2026-12-21",
          note: null,
        },
      }),
      ctx,
    );

    expect(text).toContain("routines.maintenance.lastCompact|");
  });
});

describe("lastText", () => {
  it("SHOULD say never with the given date WHEN there is a date before the app", () => {
    const result = lastText(
      item({ lastDone: null, lastDoneBefore: "2026-12-01" }),
      ctx,
    );

    expect(result.value).toBe("routines.maintenance.never");
    expect(result.sub).toContain("routines.maintenance.given");
  });

  it("SHOULD say never with no sub WHEN there is no date at all", () => {
    expect(
      lastText(item({ lastDone: null, lastDoneBefore: null }), ctx).sub,
    ).toBeUndefined();
  });

  it("SHOULD say done today WHEN it was 0 days ago, without a name", () => {
    const result = lastText(
      item({
        lastDone: {
          daysAgo: 0,
          doneById: null,
          doneByName: null,
          doneOn: "2026-12-24",
          note: null,
        },
      }),
      ctx,
    );

    expect(result.sub).toBe("routines.maintenance.lastDoneToday");
  });

  it("SHOULD say how long ago AND who WHEN it was done before", () => {
    const result = lastText(item(), ctx);

    expect(result.sub).toContain("lastDoneAgo_other");
    expect(result.sub).toContain(" · Ana");
  });
});

describe("metaText", () => {
  it("SHOULD say it counts from the last time WHEN the mode is from last done", () => {
    expect(metaText(item({ scheduleMode: "FROM_LAST_DONE" }), ctx)).toContain(
      "routines.maintenance.metaFromLastDone",
    );
  });

  it("SHOULD give the calendar day of the next date WHEN the mode is calendar", () => {
    expect(metaText(item({ scheduleMode: "CALENDAR" }), ctx)).toContain(
      '"day":12',
    );
  });

  it("SHOULD give the calendar day of today AND drop the routine name WHEN there is no next date or routine", () => {
    const text = metaText(item({ next: null, scheduleMode: "CALENDAR" }), {
      ...ctx,
      routineName: "",
    });

    expect(text).toContain('"day":24');
    expect(text.endsWith(" · ")).toBe(false);
  });
});

describe("nextCompactText", () => {
  it("SHOULD say there is no next date WHEN there is none", () => {
    expect(nextCompactText(item({ next: null }), ctx)).toEqual({
      tone: "default",
      value: "routines.maintenance.noNext",
    });
  });

  it("SHOULD be danger WHEN it is overdue", () => {
    const result = nextCompactText(
      item({
        next: { daysOverdue: 1, dueDate: "2026-12-23", state: "OVERDUE" },
      }),
      ctx,
    );

    expect(result.tone).toBe("danger");
    expect(result.value).toContain("overdueFor_one");
  });

  it("SHOULD count 0 days WHEN the overdue days are missing", () => {
    expect(
      nextCompactText(
        item({ next: { dueDate: "2026-12-23", state: "OVERDUE" } }),
        ctx,
      ).value,
    ).toContain('"count":0');
  });

  it("SHOULD say due today WHEN it is 0 days away, or days missing", () => {
    const result = nextCompactText(
      item({ next: { dueDate: "2026-12-24", state: "PENDING" } }),
      ctx,
    );

    expect(result.tone).toBe("warning");
    expect(result.value).toContain("dueTodayDate");
  });

  it("SHOULD be default tone WHEN it is more than 30 days away", () => {
    const result = nextCompactText(
      item({
        next: { daysUntil: 117, dueDate: "2027-04-20", state: "PENDING" },
      }),
      ctx,
    );

    expect(result.tone).toBe("default");
    expect(result.value).toContain("dueInDate_other");
  });
});

describe("nextText", () => {
  it("SHOULD say there is no next date WHEN there is none", () => {
    expect(nextText(item({ next: null }), ctx)).toEqual({
      tone: "default",
      value: "routines.maintenance.noNext",
    });
  });

  it("SHOULD be danger with the original date WHEN it is overdue", () => {
    const result = nextText(item(), ctx);

    expect(result.tone).toBe("danger");
    expect(result.sub).toContain("routines.maintenance.was");
  });

  it("SHOULD count 0 days WHEN the overdue days are missing", () => {
    expect(
      nextText(item({ next: { dueDate: "2026-12-23", state: "OVERDUE" } }), ctx)
        .value,
    ).toContain('"count":0');
  });

  it("SHOULD say due today WHEN it is 0 days away", () => {
    const result = nextText(
      item({ next: { dueDate: "2026-12-24", state: "PENDING" } }),
      ctx,
    );

    expect(result.value).toBe("routines.maintenance.dueToday");
    expect(result.tone).toBe("warning");
  });

  it("SHOULD be default tone WHEN it is more than 30 days away", () => {
    const result = nextText(
      item({
        next: { daysUntil: 117, dueDate: "2027-04-20", state: "PENDING" },
      }),
      ctx,
    );

    expect(result.tone).toBe("default");
    expect(result.value).toContain("dueIn_other");
  });
});

describe("sections", () => {
  it("SHOULD build the count, the label AND the title", () => {
    expect(sectionCount(1, t as never)).toContain("count_one");
    expect(sectionLabel("soon", 2, t as never)).toContain(
      "routines.maintenance.sectionLabel",
    );
    expect(sectionTitle("later", t as never)).toBe(
      "routines.maintenance.section.later",
    );
  });
});
