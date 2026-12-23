import { SCHEDULE_FIXTURES } from "./fixtures";
import {
  dueDatesBetween,
  isDueOn,
  isoWeekday,
  nextDueDates,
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
