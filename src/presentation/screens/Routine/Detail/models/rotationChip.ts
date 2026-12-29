import {
  RoutineRotation,
  RoutineTask,
} from "@domain/entities/routine/RoutineEntities";
import { routineRotationTurn } from "@domain/services/routine/routineRotation";
import {
  firstDueOnOrAfter,
  periodStart,
} from "@domain/services/routine/routineSchedule";
import {
  formatWeekdayNumber,
  SummaryContext,
} from "@screens/Routine/models/routineSummary";

export interface RotationChipInput extends SummaryContext {
  meId: string;
  members: Map<string, { name: string; photoUrl?: string }>;
  task: RoutineTask;
  today: string;
}

// Spec 175 FR 17: the chip on the right of a rotation task. OCCURRENCE: "Today: Marina · Fri: Pedro" when due today, else
// "Next: Sat 26, You"; WEEK: "This week: Marina"; MONTH: "December: Pedro". Null for an ended task, a person who left or
// a task with no rotation.
export function rotationChip(input: RotationChipInput): null | string {
  const { task, today } = input;
  const { rotation } = task;

  if (task.assignmentMode !== "ROTATION" || rotation === null) {
    return null;
  }

  if (rotation.unit !== "OCCURRENCE") {
    return periodChip(input, rotation);
  }

  const next = firstDueOnOrAfter(task, today);

  if (next === null) {
    return null;
  }

  const nextName = nameOf(input, routineRotationTurn(task, rotation, next));

  if (nextName === null) {
    return null;
  }

  if (next !== today) {
    return input.t("routines.detail.rotation.next", {
      date: formatWeekdayNumber(next, input),
      name: nextName,
    });
  }

  const after = firstDueOnOrAfter(task, tomorrow(today));
  const afterName =
    after === null
      ? null
      : nameOf(input, routineRotationTurn(task, rotation, after));

  if (after === null || afterName === null) {
    return input.t("routines.detail.rotation.todayOnly", { name: nextName });
  }

  return input.t("routines.detail.rotation.todayNext", {
    date: formatWeekdayNumber(after, input),
    next: afterName,
    today: nextName,
  });
}

function monthName(day: string, languageTag: string): string {
  const [year, month] = day.split("-").map(Number);
  const name = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  return name.charAt(0).toLocaleUpperCase(languageTag) + name.slice(1);
}

function nameOf(input: RotationChipInput, userId: null | string) {
  if (userId === null) {
    return null;
  }

  if (userId === input.meId) {
    return input.t("routines.today.you");
  }

  return input.members.get(userId)?.name ?? null;
}

// WEEK and MONTH: the person of the current period when the task has a due day in it (even one already gone: the turn is
// the same for the whole period), else the person of the next due day.
function periodChip(
  input: RotationChipInput,
  rotation: RoutineRotation,
): null | string {
  const { task, today } = input;
  const unit = rotation.unit === "MONTH" ? "MONTH" : "WEEK";
  const weekly = task.frequency.kind === "TIMES_PER_WEEK";

  if (task.endDate !== null && today > task.endDate) {
    return null;
  }

  const inPeriod = weekly
    ? today
    : firstDueOnOrAfter(task, periodStart(today, unit));
  const current =
    inPeriod !== null &&
    periodStart(inPeriod, unit) === periodStart(today, unit)
      ? inPeriod
      : null;
  const date = current ?? firstDueOnOrAfter(task, today);

  if (date === null) {
    return null;
  }

  const name = nameOf(input, routineRotationTurn(task, rotation, date));

  if (name === null) {
    return null;
  }

  if (current === null) {
    return input.t("routines.detail.rotation.next", {
      date: formatWeekdayNumber(date, input),
      name,
    });
  }

  if (unit === "WEEK") {
    return input.t("routines.detail.rotation.thisWeek", { name });
  }

  return input.t("routines.detail.rotation.thisMonth", {
    month: monthName(today, input.languageTag),
    name,
  });
}

function tomorrow(day: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, date + 1))
    .toISOString()
    .slice(0, 10);
}
