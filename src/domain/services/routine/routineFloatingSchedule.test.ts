import { TaskFrequency } from "@domain/entities/routine/RoutineEntities";

import {
  addInterval,
  nextAfterDone,
  openDateFrom,
  previewDates,
  projectedDates,
} from "./routineFloatingSchedule";

function every(
  interval: number,
  unit: "DAY" | "MONTH" | "WEEK" | "YEAR",
): TaskFrequency {
  return unit === "WEEK"
    ? { interval, kind: "INTERVAL", unit, weekdays: [] }
    : { interval, kind: "INTERVAL", unit };
}

const MONTH_X3 = every(3, "MONTH");

// The fixture table of the API `FloatingSchedule` test (open date from an anchor).
describe("openDateFrom", () => {
  it.each([
    [
      "no anchor: the start date",
      { frequency: MONTH_X3, startDate: "2026-12-24" },
      null,
      "2026-12-24",
    ],
    [
      "last done before + 3 months (AC)",
      { frequency: MONTH_X3, startDate: "2026-08-12" },
      "2026-08-12",
      "2026-11-12",
    ],
    [
      "anchor + 3 months",
      { frequency: MONTH_X3, startDate: "2026-08-12" },
      "2026-12-24",
      "2027-03-24",
    ],
    [
      "day 30 into a short month",
      { frequency: MONTH_X3, startDate: "2026-08-12" },
      "2026-11-30",
      "2027-02-28",
    ],
    [
      "29 Feb + 1 year",
      { frequency: every(1, "YEAR"), startDate: "2026-01-01" },
      "2028-02-29",
      "2029-02-28",
    ],
    [
      "WEEK x2 is +14 days",
      { frequency: every(2, "WEEK"), startDate: "2026-01-01" },
      "2026-12-24",
      "2027-01-07",
    ],
    [
      "DAY x45",
      { frequency: every(45, "DAY"), startDate: "2026-01-01" },
      "2026-12-24",
      "2027-02-07",
    ],
    [
      "done ahead (20 Dec) counts from the day it was done",
      { frequency: MONTH_X3, startDate: "2026-08-12" },
      "2026-12-20",
      "2027-03-20",
    ],
    [
      "clamps to the start date",
      { frequency: MONTH_X3, startDate: "2027-06-01" },
      "2026-12-24",
      "2027-06-01",
    ],
  ])("SHOULD compute: %s", (_name, task, anchor, expected) => {
    expect(openDateFrom({ ...task, anchor, endDate: null })).toBe(expected);
  });

  it("SHOULD return null after the end date", () => {
    expect(
      openDateFrom({
        anchor: "2026-12-24",
        endDate: "2027-03-01",
        frequency: MONTH_X3,
        startDate: "2026-08-12",
      }),
    ).toBeNull();
  });

  it("SHOULD return null for a frequency with no interval", () => {
    expect(
      openDateFrom({
        anchor: null,
        endDate: null,
        frequency: { kind: "ONCE" },
        startDate: "2026-12-24",
      }),
    ).toBeNull();
  });
});

describe("addInterval and nextAfterDone", () => {
  it("SHOULD clamp months to the month end without drifting over many steps", () => {
    expect(addInterval("2027-01-31", every(1, "MONTH"), 1)).toBe("2027-02-28");
    expect(addInterval("2027-01-31", every(1, "MONTH"), 2)).toBe("2027-03-31");
    expect(addInterval("2028-02-29", every(1, "YEAR"), 4)).toBe("2032-02-29");
  });

  it("SHOULD return the day itself for a frequency with no interval", () => {
    expect(addInterval("2026-12-24", { kind: "ONCE" })).toBe("2026-12-24");
    expect(
      addInterval("2026-12-24", { kind: "TIMES_PER_WEEK", timesPerWeek: 2 }),
    ).toBe("2026-12-24");
  });

  it("SHOULD add the interval to the day it was done (AC dates)", () => {
    expect(nextAfterDone(MONTH_X3, "2026-12-24")).toBe("2027-03-24");
    expect(nextAfterDone(MONTH_X3, "2026-12-20")).toBe("2027-03-20");
    expect(nextAfterDone(every(2, "WEEK"), "2026-12-24")).toBe("2027-01-07");
  });
});

describe("projectedDates and previewDates", () => {
  it("SHOULD list the open date and the next ones, each from the open date", () => {
    expect(projectedDates("2026-11-30", every(1, "MONTH"), 4)).toEqual([
      "2026-11-30",
      "2026-12-30",
      "2027-01-30",
      "2027-02-28",
    ]);
  });

  it("SHOULD stop at the end date", () => {
    expect(projectedDates("2026-11-12", MONTH_X3, 5, "2027-04-01")).toEqual([
      "2026-11-12",
      "2027-02-12",
    ]);
  });

  it("SHOULD preview three dates from the anchor (the form 'NEXT DATES')", () => {
    expect(
      previewDates({
        anchor: "2026-12-15",
        endDate: null,
        frequency: MONTH_X3,
        startDate: "2026-12-24",
      }),
    ).toEqual(["2027-03-15", "2027-06-15", "2027-09-15"]);
  });

  it("SHOULD preview nothing past the end date or without an interval", () => {
    const frequency: TaskFrequency = { kind: "ONCE" };

    expect(
      previewDates({
        anchor: null,
        endDate: null,
        frequency,
        startDate: "2026-12-24",
      }),
    ).toEqual([]);
    expect(
      previewDates({
        anchor: "2026-12-24",
        endDate: "2027-01-01",
        frequency: MONTH_X3,
        startDate: "2026-12-24",
      }),
    ).toEqual([]);
  });
});
