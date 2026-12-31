import {
  RoutineScheduleMode,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";

import { isMaintenance } from "./routineMaintenanceRule";

function automatic(
  frequency: TaskFrequency,
  scheduleMode: RoutineScheduleMode = "CALENDAR",
) {
  return isMaintenance({ frequency, maintenance: null, scheduleMode });
}

function every(
  interval: number,
  unit: "DAY" | "MONTH" | "WEEK" | "YEAR",
): TaskFrequency {
  return unit === "WEEK"
    ? { interval, kind: "INTERVAL", unit, weekdays: [] }
    : { interval, kind: "INTERVAL", unit };
}

// The same table as the API `MaintenanceRule` test (spec 185 FR 18).
it.each([
  ["MONTH x1", every(1, "MONTH"), true],
  ["YEAR x1", every(1, "YEAR"), true],
  ["DAY x29", every(29, "DAY"), false],
  ["DAY x30", every(30, "DAY"), true],
  ["WEEK x3", every(3, "WEEK"), false],
  ["WEEK x4", every(4, "WEEK"), true],
  ["DAY x7", every(7, "DAY"), false],
  ["ONCE", { kind: "ONCE" } as TaskFrequency, false],
  [
    "TIMES_PER_WEEK",
    { kind: "TIMES_PER_WEEK", timesPerWeek: 2 } as TaskFrequency,
    false,
  ],
])("SHOULD compute %s as automatic %s", (_name, frequency, value) => {
  expect(automatic(frequency)).toEqual({ automatic: true, value });
});

it("SHOULD treat a task that counts from the last time done as maintenance", () => {
  expect(automatic(every(2, "DAY"), "FROM_LAST_DONE")).toEqual({
    automatic: true,
    value: true,
  });
});

it("SHOULD let a stored choice win whatever the frequency or the mode", () => {
  expect(
    isMaintenance({
      frequency: every(1, "YEAR"),
      maintenance: false,
      scheduleMode: "CALENDAR",
    }),
  ).toEqual({ automatic: false, value: false });
  expect(
    isMaintenance({
      frequency: every(1, "DAY"),
      maintenance: true,
      scheduleMode: "CALENDAR",
    }),
  ).toEqual({ automatic: false, value: true });
  expect(
    isMaintenance({
      frequency: every(1, "DAY"),
      maintenance: false,
      scheduleMode: "FROM_LAST_DONE",
    }),
  ).toEqual({ automatic: false, value: false });
});
