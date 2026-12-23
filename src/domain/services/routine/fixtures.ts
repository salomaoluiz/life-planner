import { ScheduledTask } from "./routineSchedule";

// Spec 173 section 9 examples, copied from the API fixtures (parity of the pure schedule).
export interface ScheduleFixture {
  expected: string[];
  from: string;
  name: string;
  task: ScheduledTask;
  to: string;
}

function weekly(interval: number): ScheduledTask {
  return {
    endDate: null,
    frequency: {
      interval,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [1, 3, 5],
    },
    startDate: "2026-12-21",
  };
}

export const SCHEDULE_FIXTURES: ScheduleFixture[] = [
  {
    expected: ["2026-12-21", "2026-12-23", "2026-12-25"],
    from: "2026-12-21",
    name: "WEEK x1 Mon/Wed/Fri",
    task: weekly(1),
    to: "2026-12-27",
  },
  {
    expected: [
      "2026-12-21",
      "2026-12-23",
      "2026-12-25",
      "2027-01-04",
      "2027-01-06",
      "2027-01-08",
    ],
    from: "2026-12-21",
    name: "WEEK x2 skips the week of 28 Dec",
    task: weekly(2),
    to: "2027-01-10",
  },
  {
    expected: ["2027-01-31", "2027-02-28", "2027-03-31"],
    from: "2027-01-01",
    name: "MONTH x1 from the 31st clamps to the month end",
    task: {
      endDate: null,
      frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
      startDate: "2027-01-31",
    },
    to: "2027-03-31",
  },
  {
    expected: ["2028-02-29", "2029-02-28", "2030-02-28"],
    from: "2028-01-01",
    name: "YEAR from 29 Feb uses 28 Feb in common years",
    task: {
      endDate: null,
      frequency: { interval: 1, kind: "INTERVAL", unit: "YEAR" },
      startDate: "2028-02-29",
    },
    to: "2030-12-31",
  },
  {
    expected: ["2026-12-21", "2026-12-24", "2026-12-27"],
    from: "2026-12-01",
    name: "DAY x3",
    task: {
      endDate: null,
      frequency: { interval: 3, kind: "INTERVAL", unit: "DAY" },
      startDate: "2026-12-21",
    },
    to: "2026-12-28",
  },
  {
    expected: ["2026-12-28"],
    from: "2026-12-01",
    name: "ONCE",
    task: {
      endDate: null,
      frequency: { kind: "ONCE" },
      startDate: "2026-12-28",
    },
    to: "2027-12-31",
  },
  {
    expected: ["2026-12-21", "2026-12-22", "2026-12-23"],
    from: "2026-12-01",
    name: "endDate cuts the schedule",
    task: {
      endDate: "2026-12-23",
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      startDate: "2026-12-21",
    },
    to: "2026-12-31",
  },
  {
    expected: [],
    from: "2026-12-21",
    name: "TIMES_PER_WEEK has no fixed dates",
    task: {
      endDate: null,
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
      startDate: "2026-12-21",
    },
    to: "2026-12-31",
  },
];
