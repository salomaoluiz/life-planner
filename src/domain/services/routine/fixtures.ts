import {
  RoutineRotation,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";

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

// Spec 174 FR 18-19: the state and period boundaries, shared with the API `OccurrenceState` tests (same table).
export interface OccurrenceStateFixture {
  dueDate: string;
  expected: "DONE" | "OVERDUE" | "PENDING" | "SKIPPED";
  mark: "DONE" | "SKIPPED" | null;
  minutes: number;
  name: string;
  time: TaskTime;
  today: string;
}

export const OCCURRENCE_STATE_FIXTURES: OccurrenceStateFixture[] = [
  {
    dueDate: "2026-12-21",
    expected: "PENDING",
    mark: null,
    minutes: 8 * 60,
    name: "EXACT 08:00 at 08:00 is not late yet",
    time: { kind: "EXACT", time: "08:00" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "OVERDUE",
    mark: null,
    minutes: 8 * 60 + 1,
    name: "EXACT 08:00 at 08:01 is overdue",
    time: { kind: "EXACT", time: "08:00" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "PENDING",
    mark: null,
    minutes: 11 * 60 + 59,
    name: "PERIOD morning at 11:59 is pending",
    time: { kind: "PERIOD", period: "MORNING" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "OVERDUE",
    mark: null,
    minutes: 12 * 60,
    name: "PERIOD morning from 12:00 is overdue",
    time: { kind: "PERIOD", period: "MORNING" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "OVERDUE",
    mark: null,
    minutes: 18 * 60,
    name: "PERIOD afternoon from 18:00 is overdue",
    time: { kind: "PERIOD", period: "AFTERNOON" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "PENDING",
    mark: null,
    minutes: 23 * 60 + 59,
    name: "PERIOD evening is never late on its own day",
    time: { kind: "PERIOD", period: "EVENING" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "PENDING",
    mark: null,
    minutes: 23 * 60 + 59,
    name: "ANY is never late on its own day",
    time: { kind: "ANY" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-20",
    expected: "OVERDUE",
    mark: null,
    minutes: 0,
    name: "a past day is overdue",
    time: { kind: "ANY" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-22",
    expected: "PENDING",
    mark: null,
    minutes: 23 * 60,
    name: "a future day is never overdue",
    time: { kind: "EXACT", time: "00:30" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-20",
    expected: "DONE",
    mark: "DONE",
    minutes: 10 * 60,
    name: "a done mark wins over a past day",
    time: { kind: "ANY" },
    today: "2026-12-21",
  },
  {
    dueDate: "2026-12-21",
    expected: "SKIPPED",
    mark: "SKIPPED",
    minutes: 10 * 60,
    name: "a skipped mark wins",
    time: { kind: "EXACT", time: "08:00" },
    today: "2026-12-21",
  },
];

// Spec 175 FR 6: copied from the API `RotationTurn` fixtures (keep in step with the API fixtures: same inputs, same outputs).
export interface RotationTurnFixture {
  expected: Record<string, null | string>;
  name: string;
  rotation: RoutineRotation;
  task: ScheduledTask;
}

function weeklyFrom(
  interval: number,
  weekdays: number[],
  startDate = "2026-12-21",
): ScheduledTask {
  return {
    endDate: null,
    frequency: { interval, kind: "INTERVAL", unit: "WEEK", weekdays },
    startDate,
  };
}

export const ROTATION_TURN_FIXTURES: RotationTurnFixture[] = [
  {
    expected: {
      "2026-12-16": "B",
      "2026-12-18": "C",
      "2026-12-21": "A",
      "2026-12-22": null,
      "2026-12-23": "B",
      "2026-12-25": "C",
      "2026-12-28": "A",
    },
    name: "OCCURRENCE Mon/Wed/Fri, three members, anchor Monday 21",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["A", "B", "C"],
      unit: "OCCURRENCE",
    },
    task: weeklyFrom(1, [1, 3, 5], "2026-12-14"),
  },
  {
    expected: {
      "2026-12-21": "A",
      "2026-12-24": "A",
      "2026-12-27": "A",
      "2026-12-28": "B",
      "2027-01-03": "B",
      "2027-01-04": "A",
    },
    name: "WEEK unit on a daily task, two members",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["A", "B"],
      unit: "WEEK",
    },
    task: {
      endDate: null,
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      startDate: "2026-12-21",
    },
  },
  {
    expected: {
      "2026-12-21": "A",
      "2027-01-04": "B",
      "2027-01-18": "A",
    },
    name: "every 2 weeks, rotate each week: only weeks with a due day count",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["A", "B"],
      unit: "WEEK",
    },
    task: weeklyFrom(2, [1]),
  },
  {
    expected: {
      "2027-01-31": "A",
      "2027-02-28": "B",
      "2027-03-31": "C",
      "2027-04-30": "A",
    },
    name: "MONTH unit on a day-31 monthly task",
    rotation: {
      anchorDate: "2027-01-31",
      anchorPosition: 0,
      memberIds: ["A", "B", "C"],
      unit: "MONTH",
    },
    task: {
      endDate: null,
      frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
      startDate: "2027-01-31",
    },
  },
  {
    expected: {
      "2026-12-21": "C",
      "2026-12-23": "A",
      "2026-12-25": "B",
    },
    name: "anchorPosition 2 of 3 wraps",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 2,
      memberIds: ["A", "B", "C"],
      unit: "OCCURRENCE",
    },
    task: weeklyFrom(1, [1, 3, 5]),
  },
  {
    expected: {
      "2026-12-21": "A",
      "2026-12-23": "A",
      "2026-12-27": "A",
      "2026-12-28": "B",
      "2027-01-06": "A",
    },
    name: "TIMES_PER_WEEK: every date of the week has the turn of the week",
    rotation: {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["A", "B"],
      unit: "WEEK",
    },
    task: {
      endDate: null,
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 },
      startDate: "2026-12-21",
    },
  },
];
