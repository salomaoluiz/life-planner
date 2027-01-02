import {
  RoutineCommentOccurrence,
  RoutineCommentPerson,
  RoutineCommentThread,
  RoutineOccurrenceComment,
} from "@domain/entities/routine/RoutineCommentEntities";
import { commentParts } from "@domain/services/routine/routineCommentText";
import { TranslationKeys } from "@presentation/i18n/types";
import { monthName } from "@screens/Routine/models/dates";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface CommentRow {
  authorName: string;
  canEdit: boolean;
  edited: boolean;
  id: string;
  initial: string;
  isNew: boolean;
  local?: "notSent" | "sending";
  mine: boolean;
  parts: { mention: boolean; text: string }[];
  when: string;
}

// Spec 190 FR 7: "HH:mm" for a comment of today, "dd MMM HH:mm" for another day, in the time zone of the device.
export function commentWhen(
  iso: string,
  input: { languageTag: string; now: Date },
): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const time = new Intl.DateTimeFormat(input.languageTag, {
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
  }).format(date);
  const sameDay = date.toDateString() === input.now.toDateString();

  if (sameDay) {
    return time;
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = monthName(
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${day}`,
    input.languageTag,
  );

  return `${day} ${month} ${time}`;
}

// The names a token of a body can resolve to: the members, the leavers (`names`), the former label for `null`.
export function nameMap(
  thread: Pick<RoutineCommentThread, "members" | "names">,
): Record<string, null | string> {
  return {
    ...Object.fromEntries(
      thread.members.map((member) => [member.id, member.name]),
    ),
    ...thread.names,
  };
}

// "Whose it is": the person who has the occurrence; absent on a personal routine, "Any member" on a family one with nobody.
export function ownerLine(
  occurrence: RoutineCommentOccurrence,
  members: RoutineCommentPerson[],
  t: Translate,
): string | undefined {
  if (occurrence.ownerType !== "FAMILY") {
    return undefined;
  }

  const owner = members.find((member) => member.id === occurrence.ownerUserId);

  return owner
    ? t("routines.comments.owner.person" as TranslationKeys, {
        name: owner.name,
      })
    : t("routines.comments.owner.any" as TranslationKeys);
}

// Spec 190 FR 16: "Done by Ana at 08:12" for a done occurrence, else the state ("Pending", "Skipped"...).
export function stateLabel(
  occurrence: RoutineCommentOccurrence,
  input: { languageTag: string; now: Date; t: Translate },
): string {
  if (occurrence.state === "DONE" && occurrence.doneBy) {
    return input.t("routines.comments.state.doneBy" as TranslationKeys, {
      name: occurrence.doneBy.name,
      time: occurrence.markedAt ? commentWhen(occurrence.markedAt, input) : "",
    });
  }

  return input.t(
    `routines.comments.state.${occurrence.state}` as TranslationKeys,
  );
}

export function toCommentRows(input: {
  formerLabel: string;
  languageTag: string;
  meId: string;
  newIds: ReadonlySet<string>;
  now: Date;
  thread: RoutineCommentThread;
  youLabel: string;
}): CommentRow[] {
  const names = nameMap(input.thread);

  return input.thread.items.map((item: RoutineOccurrenceComment) => {
    const mine = item.author?.id === input.meId || item.local !== undefined;
    const authorName = mine
      ? input.youLabel
      : (item.author?.name ?? input.formerLabel);

    return {
      authorName,
      canEdit: item.canEdit && item.local === undefined,
      edited: item.editedAt !== undefined,
      id: item.id,
      initial: Array.from(authorName)[0]?.toUpperCase() ?? "",
      isNew: input.newIds.has(item.id),
      local: item.local,
      mine,
      parts: commentParts(item.body, names, input.formerLabel),
      when: commentWhen(item.createdAt, input),
    };
  });
}
