import { RoutineGoalDayView } from "@domain/entities/routine/RoutineGoalEntities";

import {
  amountIssue,
  barPct,
  chipRows,
  dayPills,
  entryRows,
  parseTyped,
} from "./goalEntryUIModel";

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

const view: RoutineGoalDayView = {
  allowedDates: ["2026-12-24", "2026-12-23", "2026-12-22"],
  day: {
    canLog: true,
    dueDate: "2026-12-24",
    entryCount: 2,
    goal: 8,
    state: "IN_PROGRESS",
    taskId: "t-1",
    total: 5,
    unit: "GLASSES",
  },
  entries: [
    { amount: 2, id: "e-1", loggedAt: "2026-12-24T11:00:00.000Z" },
    { amount: 1, id: "e-2", loggedAt: "2026-12-24T13:05:00.000Z" },
  ],
};

it("SHOULD name today AND yesterday, then the weekday of the other days", () => {
  expect(dayPills(view.allowedDates, t as never, (d) => `day ${d}`)).toEqual([
    { date: "2026-12-24", label: "routines.goal.today" },
    { date: "2026-12-23", label: "routines.goal.yesterday" },
    { date: "2026-12-22", label: "day 2026-12-22" },
  ]);
});

it("SHOULD build the entry rows with the unit agreeing with the amount", () => {
  const rows = entryRows(view, {
    formatTime: (instant) => instant.slice(11, 16),
    languageTag: "pt-BR",
    t: t as never,
  });

  expect(rows[0]).toMatchObject({ id: "e-1", time: "11:00" });
  expect(rows[0].label).toContain("GLASSES_other");
  expect(rows[1].label).toContain("GLASSES_one");
});

it("SHOULD build the quick chips from the step", () => {
  expect(chipRows(0.5, "pt-BR").map((chip) => chip.label)).toEqual([
    "+0,5",
    "+1",
    "+1,5",
    "+2,5",
  ]);
});

it("SHOULD flag a typed amount the unit refuses, AND stay quiet when empty", () => {
  expect(amountIssue("1,5", parseTyped("1,5", view))).toBe("SCALE");
  expect(amountIssue("", parseTyped("", view))).toBeNull();
  expect(amountIssue("2", parseTyped("2", view))).toBeNull();
  expect(parseTyped("2", undefined)).toEqual({ ok: false, reason: "RANGE" });
});

it("SHOULD give the bar percent of the day", () => {
  expect(barPct(view)).toBe(63);
});
