import { SCHEDULE_FIXTURES } from "./fixtures";
import {
  countDueBetween,
  dueDatesBetween,
  firstDueOnOrAfter,
  isDueOn,
  isoWeekday,
  nextDueAfter,
  nextDueDates,
  periodsBetween,
  periodStart,
  ScheduledTask,
  weekTarget,
} from "./routineSchedule";

describe("dueDatesBetween (shared fixtures)", () => {
  it.each(SCHEDULE_FIXTURES)("SHOULD match the fixture $name", (fixture) => {
    expect(dueDatesBetween(fixture.task, fixture.from, fixture.to)).toEqual(
      fixture.expected,
    );
  });
});

describe("isDueOn", () => {
  const weekly: ScheduledTask = {
    endDate: null,
    frequency: { interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [1] },
    startDate: "2026-12-21",
  };

  it("SHOULD be false before the start date AND after the end date", () => {
    expect(isDueOn(weekly, "2026-12-14")).toBe(false);
    expect(isDueOn({ ...weekly, endDate: "2026-12-22" }, "2026-12-28")).toBe(
      false,
    );
  });

  it("SHOULD be true on a due weekday", () => {
    expect(isDueOn(weekly, "2026-12-28")).toBe(true);
  });
});

describe("isoWeekday", () => {
  it("SHOULD give Monday 1 AND Sunday 7", () => {
    expect(isoWeekday("2026-12-21")).toBe(1);
    expect(isoWeekday("2026-12-27")).toBe(7);
  });
});

describe("weekTarget", () => {
  it("SHOULD return the times a week or null", () => {
    expect(
      weekTarget({
        endDate: null,
        frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
        startDate: "2026-12-21",
      }),
    ).toBe(2);
    expect(weekTarget(SCHEDULE_FIXTURES[0].task)).toBeNull();
  });
});

describe("nextDueDates", () => {
  it("SHOULD list the next three dates from today", () => {
    expect(nextDueDates(SCHEDULE_FIXTURES[0].task, "2026-12-21", 3)).toEqual([
      "2026-12-21",
      "2026-12-23",
      "2026-12-25",
    ]);
  });

  it("SHOULD find a yearly date", () => {
    expect(
      nextDueDates(
        {
          endDate: null,
          frequency: { interval: 5, kind: "INTERVAL", unit: "YEAR" },
          startDate: "2026-12-21",
        },
        "2026-12-22",
        1,
      ),
    ).toEqual(["2031-12-21"]);
  });

  it("SHOULD be empty for a times-a-week task", () => {
    expect(
      nextDueDates(
        {
          endDate: null,
          frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
          startDate: "2026-12-21",
        },
        "2026-12-21",
        3,
      ),
    ).toEqual([]);
  });
});

describe("Spec 175 schedule helpers", () => {
  const weekly: ScheduledTask = {
    endDate: null,
    frequency: {
      interval: 1,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [1, 3, 5],
    },
    startDate: "2026-12-21",
  };
  const monthly: ScheduledTask = {
    endDate: null,
    frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
    startDate: "2027-01-31",
  };

  it("countDueBetween agrees with the brute-force list", () => {
    const cases: [ScheduledTask, string, string][] = [
      [weekly, "2026-12-21", "2027-02-01"],
      [weekly, "2026-12-23", "2026-12-26"],
      [monthly, "2027-01-01", "2027-06-01"],
      [
        {
          endDate: null,
          frequency: { interval: 3, kind: "INTERVAL", unit: "DAY" },
          startDate: "2026-12-21",
        },
        "2026-12-22",
        "2027-02-01",
      ],
      [{ ...weekly, endDate: "2027-01-08" }, "2026-12-21", "2027-03-01"],
    ];

    cases.forEach(([task, from, to]) => {
      const last = new Date(Date.parse(`${to}T00:00:00.000Z`) - 86_400_000)
        .toISOString()
        .slice(0, 10);

      expect(countDueBetween(task, from, to)).toBe(
        dueDatesBetween(task, from, last).length,
      );
    });
    expect(countDueBetween(weekly, "2026-12-25", "2026-12-21")).toBe(0);
  });

  it("countDueBetween handles ONCE and TIMES_PER_WEEK", () => {
    const once: ScheduledTask = {
      endDate: null,
      frequency: { kind: "ONCE" },
      startDate: "2026-12-21",
    };

    expect(countDueBetween(once, "2026-12-01", "2026-12-22")).toBe(1);
    expect(countDueBetween(once, "2026-12-22", "2026-12-30")).toBe(0);
    expect(
      countDueBetween(
        {
          endDate: null,
          frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
          startDate: "2026-12-21",
        },
        "2026-12-21",
        "2027-01-21",
      ),
    ).toBe(0);
  });

  it("firstDueOnOrAfter and nextDueAfter", () => {
    expect(firstDueOnOrAfter(weekly, "2026-12-22")).toBe("2026-12-23");
    expect(firstDueOnOrAfter(weekly, "2026-01-01")).toBe("2026-12-21");
    expect(nextDueAfter(weekly, "2026-12-23")).toBe("2026-12-25");
    expect(
      firstDueOnOrAfter({ ...weekly, endDate: "2026-12-22" }, "2026-12-22"),
    ).toBeNull();
  });

  it("periodStart and periodsBetween", () => {
    expect(periodStart("2026-12-23", "WEEK")).toBe("2026-12-21");
    expect(periodStart("2026-12-23", "MONTH")).toBe("2026-12-01");
    expect(periodsBetween("2026-12-21", "2027-01-04", "WEEK")).toBe(2);
    expect(periodsBetween("2027-01-04", "2026-12-21", "WEEK")).toBe(-2);
    expect(periodsBetween("2026-12-31", "2027-02-01", "MONTH")).toBe(2);
  });
});
