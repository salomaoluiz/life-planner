import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOccurrenceState,
  RoutineSkipReason,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  RoutineClock,
  routineEffectiveState,
} from "@domain/services/routine/routineOccurrence";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  routineTimeLabel,
  Translate,
} from "@screens/Routine/models/routineSummary";

export interface OccurrenceBadge {
  key: "ahead" | "any" | "overdue" | "week";
  label: string;
  tone: "accent" | "expense" | "income" | "neutral";
}

export interface OccurrenceUI {
  assignees: { name: string; photoUrl?: string }[];
  badges: OccurrenceBadge[];
  // "Mark X as done" on an open circle, "Undo X" on a marked one.
  checkLabel: string;
  dueDate: string;
  // The occurrence has a family owner (so "Mark by…" makes sense).
  isFamily: boolean;
  key: string;
  marked: boolean;
  menuLabel: string;
  meta: string;
  name: string;
  occurrence: RoutineOccurrence;
  readOnly: boolean;
  routineColor: string;
  routineIcon: string;
  state: RoutineOccurrenceState;
  taskId: string;
}

export interface OccurrenceUIInput {
  clock: RoutineClock;
  day: RoutineDay;
  // An id that distinguishes the copies of a two-assignee task in the by-person sections.
  keyPrefix?: string;
  languageTag: string;
  meId: string;
  members: Map<string, { name: string; photoUrl?: string }>;
  occurrence: RoutineOccurrence;
  // The person section the row is in: the other assignees read "also in <name>".
  sectionKey?: string;
  t: Translate;
  timeZone?: string;
}

const REASON_KEYS: Record<RoutineSkipReason, TranslationKeys> = {
  NO_TIME: "routines.skip.noTime",
  NOT_NEEDED: "routines.skip.notNeeded",
  TRAVELING: "routines.skip.traveling",
};

// "08:10" in the viewer's zone.
export function formatClockTime(
  instant: string,
  languageTag: string,
  timeZone?: string,
): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
  };

  try {
    return new Intl.DateTimeFormat(languageTag, {
      ...options,
      timeZone,
    }).format(new Date(instant));
  } catch {
    return new Intl.DateTimeFormat(languageTag, options).format(
      new Date(instant),
    );
  }
}

// "Fri 18" / "sex 18": the weekday and the day of the month (the artboards' short date).
export function formatShortDay(day: string, t: Translate): string {
  const [year, month, date] = day.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  const key = String(weekday === 0 ? 7 : weekday);

  return `${t(`routines.weekday.short.${key}` as TranslationKeys)} ${date}`;
}

// Spec 174 FR 27: the row of an occurrence: the name, the meta line and the badges, in the language of the user.
export function toOccurrenceUIModel(input: OccurrenceUIInput): OccurrenceUI {
  const { clock, day, occurrence, t } = input;
  const ref = day.routines[occurrence.routineId];
  const mark = occurrence.mark;
  const state = routineEffectiveState(occurrence, clock);
  const isFamily = ref?.owner.type === OwnerType.FAMILY;
  const marked = mark !== null;
  const name = occurrence.task.name;

  function person(id: null | string): string {
    if (id === null) {
      return t("routines.formerMember");
    }

    if (id === input.meId) {
      return t("routines.today.you");
    }

    return input.members.get(id)?.name ?? t("routines.formerMember");
  }

  function metaOf(): string {
    const routine = ref?.name ?? "";

    if (mark?.status === "DONE") {
      return [routine, doneText(mark)].filter(Boolean).join(" · ");
    }

    if (mark?.status === "SKIPPED") {
      return [routine, skippedText(mark)].filter(Boolean).join(" · ");
    }

    if (occurrence.dueDate < clock.today) {
      return t("routines.today.previousMeta", {
        date: formatShortDay(occurrence.dueDate, t),
        routine,
      });
    }

    return [routine, routineTimeLabel(occurrence.task.time, t)]
      .filter(Boolean)
      .join(" · ");
  }

  function doneText(done: RoutineTaskMark): string {
    const by = person(done.doneById);

    if (done.doneOn < occurrence.dueDate) {
      return t("routines.today.doneAheadMeta", {
        date: formatShortDay(done.doneOn, t),
        name: by,
      });
    }

    if (done.markedById !== null && done.markedById !== done.doneById) {
      return t("routines.today.doneByMarkedBy", {
        marker: person(done.markedById),
        name: by,
      });
    }

    return t("routines.today.doneBy", {
      name: by,
      time: formatClockTime(done.markedAt, input.languageTag, input.timeZone),
    });
  }

  function skippedText(skipped: RoutineTaskMark): string {
    const reason =
      skipped.skipReason ??
      (skipped.skipReasonKey ? t(REASON_KEYS[skipped.skipReasonKey]) : null) ??
      t("routines.today.noReason");

    return t("routines.today.skipped", { reason });
  }

  const badges: OccurrenceBadge[] = [];

  if (state === "OVERDUE") {
    badges.push({
      key: "overdue",
      label: t("routines.today.overdue"),
      tone: "expense",
    });
  }

  if (occurrence.week) {
    badges.push({
      key: "week",
      label: t("routines.today.weekProgress", {
        done: occurrence.week.done,
        target: occurrence.week.target,
      }),
      tone: "accent",
    });
  }

  if (isFamily && occurrence.task.assigneeIds.length === 0 && !marked) {
    badges.push({
      key: "any",
      label: t("routines.today.anyMember"),
      tone: "neutral",
    });
  }

  if (mark?.status === "DONE" && mark.doneOn < occurrence.dueDate) {
    badges.push({
      key: "ahead",
      label: t("routines.today.doneAhead"),
      tone: "income",
    });
  }

  return {
    assignees: isFamily
      ? occurrence.task.assigneeIds.map((id) => ({
          name: id === input.meId ? t("routines.today.you") : person(id),
          photoUrl: input.members.get(id)?.photoUrl,
        }))
      : [],
    badges,
    checkLabel: marked
      ? t("routines.today.undoMark", { name })
      : t("routines.today.markDone", { name }),
    dueDate: occurrence.dueDate,
    isFamily,
    key: `${input.keyPrefix ?? ""}${occurrence.taskId}.${occurrence.dueDate}`,
    marked,
    menuLabel: t("routines.today.menuA11y", { name }),
    meta: withAlsoIn(metaOf(), input),
    name,
    occurrence,
    readOnly: ref?.readOnly === true,
    routineColor: ref?.color ?? "",
    routineIcon: ref?.icon ?? "",
    state,
    taskId: occurrence.taskId,
  };
}

// By person, a task of two assignees repeats: the second copy says who else has it.
function withAlsoIn(meta: string, input: OccurrenceUIInput): string {
  const { occurrence, sectionKey, t } = input;

  if (!sectionKey || occurrence.task.assigneeIds.length < 2) {
    return meta;
  }

  const others = occurrence.task.assigneeIds
    .map((id) => (id === input.meId ? "ME" : id))
    .filter((id) => id !== sectionKey)
    .map((id) =>
      id === "ME"
        ? t("routines.today.you")
        : (input.members.get(id)?.name ?? t("routines.formerMember")),
    );

  return others.length === 0
    ? meta
    : `${meta} · ${t("routines.today.alsoIn", { name: others.join(", ") })}`;
}
