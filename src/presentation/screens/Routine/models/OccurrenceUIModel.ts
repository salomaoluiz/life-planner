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
import { expiryLabel } from "@domain/services/routine/routineSwapExpiry";
import { TranslationKeys } from "@presentation/i18n/types";
import { goalRowUI, GoalRowUI } from "@screens/Routine/models/GoalUIModel";
import {
  formatMonthDay,
  routineTimeLabel,
  Translate,
} from "@screens/Routine/models/routineSummary";

export interface OccurrenceBadge {
  key: "ahead" | "any" | "missed" | "overdue" | "week";
  label: string;
  tone: "accent" | "expense" | "income" | "neutral";
}

// Spec 177 FR 20: the swap badge of a row: a request sent ("Request sent", "Nobody accepted yet", "<name> refused") or an
// owner that changed ("Your turn · swapped", "<name>'s turn · changed"). It replaces the rotation turn badge.
export interface OccurrenceSwapBadge {
  kind: "changed" | "nobody" | "refused" | "sent" | "swapped";
  label: string;
  tone: "accent" | "expense" | "warning";
}

// The badge of a rotation row: "Your turn", "<name>'s turn", "In place of <name>" or the former member.
export interface OccurrenceTurn {
  badge: "former" | "inPlaceOf" | "mine" | "other";
  label: string;
  person: null | { name: string; photoUrl?: string };
}

export interface OccurrenceUI {
  assignees: { name: string; photoUrl?: string }[];
  badges: OccurrenceBadge[];
  // "Mark X as done" on an open circle, "Undo X" on a marked one.
  checkLabel: string;
  dueDate: string;
  // Spec 191 FR 16: the habit row of a task with a daily goal (absent for the other tasks).
  goal?: GoalRowUI;
  // The occurrence has a family owner (so "Mark by…" makes sense).
  isFamily: boolean;
  key: string;
  // Spec 185 FR 18: the task is maintenance (the "Maintenance" badge).
  maintenance: boolean;
  marked: boolean;
  menuLabel: string;
  meta: string;
  name: string;
  // Spec 185 FR 22: the note of a done mark (an icon on the row).
  note: null | string;
  occurrence: RoutineOccurrence;
  readOnly: boolean;
  // Spec 185 FR 5-6: the room of the task (the room badge); null = no room.
  room: null | { dot: string; id: string; name: string };
  routineColor: string;
  routineIcon: string;
  state: RoutineOccurrenceState;
  // Spec 177 FR 20: null when there is no request and no override on the row.
  swap: null | OccurrenceSwapBadge;
  taskId: string;
  // Spec 175 FR 18: the turn badge of a rotation occurrence; null on an ASSIGNEES task and on a done row by the turn person.
  turn: null | OccurrenceTurn;
}

export interface OccurrenceUIInput {
  clock: RoutineClock;
  day: RoutineDay;
  // An id that distinguishes the copies of a two-assignee task in the by-person sections.
  keyPrefix?: string;
  languageTag: string;
  meId: string;
  members: Map<string, { name: string; photoUrl?: string }>;
  // The clock of the expiry labels (defaults to the device clock).
  now?: Date;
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

  const rotating = occurrence.task.assignmentMode === "ROTATION";
  // Spec 177 FR 1: whose it is after the per-date override; a mark keeps the stored turn.
  const ownerId = occurrence.ownerUserId;
  const turnId = marked ? occurrence.turnUserId : ownerId;
  const turnMine = turnId !== null && turnId === input.meId;
  const swap = swapBadge();
  const turnName = person(turnId);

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

    return [
      routine,
      routineTimeLabel(occurrence.task.time, t),
      swapMeta() || rotationMeta(),
    ]
      .filter(Boolean)
      .join(" · ");
  }

  // Spec 177 FR 20: "was <previous>'s, passed by <name>" / "changed by <name>" and the request line of a sent request.
  function swapMeta(): string {
    const { override, request } = occurrence;

    if (override !== null) {
      return override.source === "DIRECT"
        ? t("routines.swap.row.changedBy", {
            name: person(override.changedById),
          })
        : t("routines.swap.row.wasPassed", {
            name: person(override.changedById),
            previous: person(override.previousUserId),
          });
    }

    if (request?.status !== "OPEN") {
      return "";
    }

    const when = whenText(request.expiresAt);

    return request.targetUserId === null
      ? t("routines.swap.row.metaOpen", { when })
      : t("routines.swap.row.metaTo", {
          name: person(request.targetUserId),
          when,
        });
  }

  function whenText(expiresAt: string): string {
    const label = expiryLabel(
      expiresAt,
      input.now ?? new Date(),
      input.languageTag,
      input.timeZone,
    );

    return t(`routines.swap.when.${label.key}` as TranslationKeys, {
      date: label.date ?? "",
      time: label.time,
    });
  }

  function swapBadge(): null | OccurrenceSwapBadge {
    const { override, request } = occurrence;

    if (marked) {
      return null;
    }

    if (override !== null) {
      const mine = ownerId === input.meId;
      const owner = mine
        ? t("routines.swap.row.yourTurn")
        : t("routines.swap.row.turnOf", { name: person(ownerId) });
      const changed = override.source === "DIRECT";

      return {
        kind: changed ? "changed" : "swapped",
        label: t(
          changed ? "routines.swap.row.changed" : "routines.swap.row.swapped",
          { owner },
        ),
        tone: mine ? "accent" : "expense",
      };
    }

    if (request?.status === "OPEN") {
      const nobody = request.nobodyLeft;

      return {
        kind: nobody ? "nobody" : "sent",
        label: t(
          nobody ? "routines.swap.row.nobody" : "routines.swap.row.sent",
        ),
        tone: "warning",
      };
    }

    if (request?.status === "REFUSED") {
      return {
        kind: "refused",
        label: t("routines.swap.row.refusedBy", {
          name: person(request.refusedById ?? request.targetUserId),
        }),
        tone: "expense",
      };
    }

    return null;
  }

  // FR 18: "next: Fri 25, Pedro" (each occurrence), "Marina's week (21–27 dec)" or "Marina's month".
  function rotationMeta(): string {
    const { rotationNext, rotationUnit } = occurrence.task;

    if (!rotating || turnId === null) {
      return "";
    }

    if (rotationUnit === "WEEK") {
      const range = weekRange(occurrence.dueDate, input.languageTag);

      return turnMine
        ? t("routines.today.rotationWeekMine", { range })
        : t("routines.today.rotationWeek", { name: turnName, range });
    }

    if (rotationUnit === "MONTH") {
      return turnMine
        ? t("routines.today.rotationMonthMine")
        : t("routines.today.rotationMonth", { name: turnName });
    }

    return rotationNext
      ? t("routines.today.rotationNext", {
          date: formatShortDay(rotationNext.date, t),
          name: person(rotationNext.userId),
        })
      : "";
  }

  // FR 13: a done row by someone else than the turn person reads "Done by X in place of Y at 08:12", with "marked by Z".
  function inPlaceOf(done: RoutineTaskMark): boolean {
    return (
      rotating &&
      turnId !== null &&
      done.doneById !== turnId &&
      done.doneOn >= occurrence.dueDate
    );
  }

  function doneText(done: RoutineTaskMark): string {
    const by = person(done.doneById);

    if (done.doneOn < occurrence.dueDate) {
      return t("routines.today.doneAheadMeta", {
        date: formatShortDay(done.doneOn, t),
        name: by,
      });
    }

    if (inPlaceOf(done)) {
      const text = t("routines.today.doneInPlaceOf", {
        doneBy: by,
        time: formatClockTime(done.markedAt, input.languageTag, input.timeZone),
        turn: turnName,
      });

      return done.markedById !== null && done.markedById !== done.doneById
        ? `${text} · ${t("routines.today.markedBy", { name: person(done.markedById) })}`
        : text;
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
    if (rotating && turnId !== null) {
      const head = turnMine
        ? t("routines.today.skippedTurnMine")
        : t("routines.today.skippedTurn", { name: turnName });
      const why =
        skipped.skipReason ??
        (skipped.skipReasonKey ? t(REASON_KEYS[skipped.skipReasonKey]) : null);

      return why ? `${head} · “${why}”` : head;
    }

    const reason =
      skipped.skipReason ??
      (skipped.skipReasonKey ? t(REASON_KEYS[skipped.skipReasonKey]) : null) ??
      t("routines.today.noReason");

    return t("routines.today.skipped", { reason });
  }

  function roomOf(): OccurrenceUI["room"] {
    const room =
      occurrence.roomId === null
        ? undefined
        : day.rooms.find((candidate) => candidate.id === occurrence.roomId);

    return room ? { dot: room.color, id: room.id, name: room.name } : null;
  }

  const badges: OccurrenceBadge[] = [];

  if (state === "OVERDUE") {
    badges.push({
      key: "overdue",
      label: t("routines.today.overdue"),
      tone: "expense",
    });
  }

  if (state === "MISSED") {
    badges.push({
      key: "missed",
      label: t("routines.today.missed"),
      tone: "neutral",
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

  if (
    isFamily &&
    !rotating &&
    occurrence.task.assigneeIds.length === 0 &&
    !marked
  ) {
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

  const turnPerson =
    (rotating || occurrence.override !== null) && turnId !== null
      ? { name: turnName, photoUrl: input.members.get(turnId)?.photoUrl }
      : null;

  function assigneesOf(): OccurrenceUI["assignees"] {
    // Spec 177 FR 20: the avatar is the new owner after an override.
    if (rotating || (occurrence.override !== null && !marked)) {
      return turnPerson ? [turnPerson] : [];
    }

    if (!isFamily) {
      return [];
    }

    return occurrence.task.assigneeIds.map((id) => ({
      name: id === input.meId ? t("routines.today.you") : person(id),
      photoUrl: input.members.get(id)?.photoUrl,
    }));
  }

  return {
    // FR 18: a rotation row shows only the avatar of its turn person.
    assignees: assigneesOf(),
    badges,
    checkLabel: marked
      ? t("routines.today.undoMark", { name })
      : t("routines.today.markDone", { name }),
    dueDate: occurrence.dueDate,
    ...(occurrence.goal
      ? {
          goal: goalRowUI({
            dueDate: occurrence.dueDate,
            goal: occurrence.goal,
            languageTag: input.languageTag,
            ...(occurrence.goal.lastLoggedAt
              ? {
                  lastAtTime: formatClockTime(
                    occurrence.goal.lastLoggedAt,
                    input.languageTag,
                    input.timeZone,
                  ),
                }
              : {}),
            routineName: ref?.name ?? "",
            skipped: mark?.status === "SKIPPED",
            t,
            today: clock.today,
          }),
        }
      : {}),
    isFamily,
    key: `${input.keyPrefix ?? ""}${occurrence.taskId}.${occurrence.dueDate}`,
    maintenance: occurrence.maintenance,
    marked,
    menuLabel: t("routines.today.menuA11y", { name }),
    meta: withAlsoIn(metaOf(), input),
    name,
    note: mark?.status === "DONE" ? mark.note : null,
    occurrence,
    readOnly: ref?.readOnly === true,
    room: roomOf(),
    routineColor: ref?.color ?? "",
    routineIcon: ref?.icon ?? "",
    state,
    swap,
    taskId: occurrence.taskId,
    turn: rotating && swap === null ? turnOf() : null,
  };

  function turnOf(): null | OccurrenceTurn {
    if (turnId === null) {
      return {
        badge: "former",
        label: t("routines.today.turn.former"),
        person: null,
      };
    }

    if (mark?.status === "DONE") {
      return inPlaceOf(mark)
        ? {
            badge: "inPlaceOf",
            label: t("routines.today.turn.inPlaceOf", { name: turnName }),
            person: turnPerson,
          }
        : null;
    }

    if (mark?.status === "SKIPPED") {
      return null;
    }

    return turnMine
      ? {
          badge: "mine",
          label: t("routines.today.turn.mine"),
          person: turnPerson,
        }
      : {
          badge: "other",
          label: t("routines.today.turn.other", { name: turnName }),
          person: turnPerson,
        };
  }
}

// "21–27 dec" / "Dec 21–27": the Monday-to-Sunday week of a day, the month said once when both ends share it.
function weekRange(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  const monday = new Date(
    Date.UTC(year, month - 1, date - (weekday === 0 ? 6 : weekday - 1)),
  );
  const sunday = new Date(monday.getTime() + 6 * 86_400_000);
  const startDay = monday.toISOString().slice(0, 10);
  const endDay = sunday.toISOString().slice(0, 10);
  const endText = formatMonthDay(endDay, languageTag);

  if (startDay.slice(0, 7) !== endDay.slice(0, 7)) {
    return `${formatMonthDay(startDay, languageTag)}–${endText}`;
  }

  const first = String(Number(startDay.slice(8)));
  const last = String(Number(endDay.slice(8)));

  return endText.replace(last, `${first}–${last}`);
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
