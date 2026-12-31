import {
  RoutineNotices,
  RoutineNoticeUpcoming,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

import { formatShortDay } from "./OccurrenceUIModel";

export interface NoticeChipUI {
  enabled: boolean;
  label: string;
  type: string;
}

export interface NoticeRowUI {
  dueDate: string;
  greyed: boolean;
  key: string;
  sub: string;
  taskId: string;
  time: string;
  title: string;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// The second line of a row: who it is for, or why it is greyed out (no reminder is sent).
export function subLabel(row: RoutineNoticeUpcoming, t: Translate): string {
  if (row.skipped === "QUIET_HOURS") {
    return t("routines.notices.quietSkipped");
  }

  if (row.skipped === "SWAPPED_AWAY") {
    return t("routines.notices.swappedAway", { name: row.takenBy?.name ?? "" });
  }

  return t(`routines.notices.whose.${row.whose}` as TranslationKeys);
}

// The subtitle: "Casa · família Silva · vale só para você" (the sheet drops the family name).
export function subtitleOf(
  notices: RoutineNotices,
  compact: boolean,
  t: Translate,
): string {
  const { name, ownerName, ownerType } = notices.routine;

  if (compact || ownerType !== OwnerType.FAMILY) {
    return t("routines.notices.subtitlePersonal", { routine: name });
  }

  return t("routines.notices.subtitleFamily", {
    family: ownerName,
    routine: name,
  });
}

export function toNoticeChips(
  notices: RoutineNotices,
  compact: boolean,
  t: Translate,
): NoticeChipUI[] {
  // Spec 183: the weekly report belongs to the owner, never to one routine: it is not a chip here.
  return notices.types
    .filter((item) => item.type !== "ROUTINE_REPORT")
    .map((item) => ({
      enabled: item.enabled,
      label: t(
        `routines.notices.${compact ? "chipShort" : "chip"}.${item.type}` as TranslationKeys,
      ),
      type: item.type,
    }));
}

export function toNoticeRows(
  notices: RoutineNotices,
  today: string,
  t: Translate,
): NoticeRowUI[] {
  return notices.upcoming.map((row) => ({
    dueDate: row.dueDate,
    greyed: row.skipped !== null,
    key: `${row.taskId}-${row.dueDate}-${row.time}`,
    sub: subLabel(row, t),
    taskId: row.taskId,
    time: whenLabel(row, today, t),
    title: row.taskName,
  }));
}

// Spec 180 FR 18: "Today 19:00" for today, "Thu 24 19:00" for the other days.
export function whenLabel(
  row: Pick<RoutineNoticeUpcoming, "dueDate" | "time">,
  today: string,
  t: Translate,
): string {
  return row.dueDate === today
    ? t("routines.notices.when.today", { time: row.time })
    : t("routines.notices.when.weekday", {
        time: row.time,
        weekday: formatShortDay(row.dueDate, t),
      });
}
