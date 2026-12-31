import {
  RoutineMaintenanceChoice,
  RoutineScheduleMode,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";

// Intervals that come back "every few weeks or longer": a month or more.
const DAYS_AS_MAINTENANCE = 30;
const WEEKS_AS_MAINTENANCE = 4;

// Spec 185 FR 18: pure mirror of the API `MaintenanceRule`. A stored choice always wins; without one a task is
// maintenance when it counts from the last time done or its interval is a month or more (`DAY` 30+, `WEEK` 4+, `MONTH`,
// `YEAR`). `ONCE` and `TIMES_PER_WEEK` never are.
export function isMaintenance(input: {
  frequency: TaskFrequency;
  maintenance: boolean | null;
  scheduleMode: RoutineScheduleMode;
}): RoutineMaintenanceChoice {
  if (input.maintenance !== null) {
    return { automatic: false, value: input.maintenance };
  }

  return {
    automatic: true,
    value:
      input.scheduleMode === "FROM_LAST_DONE" || byFrequency(input.frequency),
  };
}

function byFrequency(frequency: TaskFrequency): boolean {
  if (frequency.kind !== "INTERVAL") {
    return false;
  }

  switch (frequency.unit) {
    case "DAY":
      return frequency.interval >= DAYS_AS_MAINTENANCE;
    case "MONTH":
    case "YEAR":
      return true;
    case "WEEK":
      return frequency.interval >= WEEKS_AS_MAINTENANCE;
  }
}
