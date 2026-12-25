import {
  MaintenanceItem,
  MaintenanceSectionKey,
} from "@domain/entities/routine/RoutineMaintenanceEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { formatFullDay } from "@screens/Routine/models/fullDay";
import {
  routineFrequencySummary,
  Translate,
} from "@screens/Routine/models/routineSummary";

export interface MaintenanceTextContext {
  languageTag: string;
  routineName: string;
  t: Translate;
  today: string;
}

export type MaintenanceTone = "danger" | "default" | "warning";

// A date due within this many days is amber (the artboards' "Due in 10 days").
export const SOON_DAYS = 30;

const SECTION_TITLES: Record<MaintenanceSectionKey, TranslationKeys> = {
  later: "routines.maintenance.section.later",
  overdue: "routines.maintenance.section.overdue",
  soon: "routines.maintenance.section.soon",
};

// "12/08": the day and the month as numbers in the order of the language (the phone card).
export function formatDayMonth(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, date)));
}

// Spec 185 FR 20: "every 3 months" / "every month" for the repeats the Maintenance screen lists; other kinds use the
// summary of the task.
export function frequencyText(
  item: Pick<MaintenanceItem, "frequency">,
  ctx: Pick<MaintenanceTextContext, "languageTag" | "t" | "today">,
): string {
  const { frequency } = item;

  if (frequency.kind !== "INTERVAL") {
    return routineFrequencySummary(frequency, ctx.today, ctx);
  }

  const { interval, unit } = frequency;
  const keys = {
    DAY: ["day", "days"],
    MONTH: ["month", "months"],
    WEEK: ["week", "weeks"],
    YEAR: ["year", "years"],
  }[unit];

  return interval === 1
    ? ctx.t(`routines.maintenance.every.${keys[0]}` as TranslationKeys)
    : ctx.t(`routines.maintenance.every.${keys[1]}` as TranslationKeys, {
        count: interval,
      });
}

// The phone line: "Last: 12/08 · Ana".
export function lastCompactText(
  item: MaintenanceItem,
  ctx: MaintenanceTextContext,
): string {
  const { languageTag, t } = ctx;

  if (!item.lastDone) {
    return t("routines.maintenance.never");
  }

  const date = formatDayMonth(item.lastDone.doneOn, languageTag);

  return item.lastDone.doneByName
    ? t("routines.maintenance.lastCompactBy", {
        date,
        name: item.lastDone.doneByName,
      })
    : t("routines.maintenance.lastCompact", { date });
}

// The "last time" cell: the date and, under it, how long ago and who ("Done 134 days ago · Ana") or "given: <date>".
export function lastText(
  item: MaintenanceItem,
  ctx: MaintenanceTextContext,
): { sub?: string; value: string } {
  const { languageTag, t } = ctx;

  if (!item.lastDone) {
    return {
      sub: item.lastDoneBefore
        ? t("routines.maintenance.given", {
            date: formatFullDay(item.lastDoneBefore, languageTag),
          })
        : undefined,
      value: t("routines.maintenance.never"),
    };
  }

  const { daysAgo, doneByName, doneOn } = item.lastDone;
  const ago =
    daysAgo === 0
      ? t("routines.maintenance.lastDoneToday")
      : t(pluralKey("routines.maintenance.lastDoneAgo", daysAgo), {
          count: daysAgo,
        });

  return {
    sub: doneByName ? `${ago} · ${doneByName}` : ago,
    value: formatFullDay(doneOn, languageTag),
  };
}

// The 12/700 line under the name on the web: "every 3 months · counts from the last time · Home".
export function metaText(
  item: MaintenanceItem,
  ctx: MaintenanceTextContext,
): string {
  const mode =
    item.scheduleMode === "FROM_LAST_DONE"
      ? ctx.t("routines.maintenance.metaFromLastDone")
      : ctx.t("routines.maintenance.metaCalendar", {
          day: Number((item.next?.dueDate ?? ctx.today).slice(8, 10)),
        });

  return [frequencyText(item, ctx), mode, ctx.routineName]
    .filter(Boolean)
    .join(" · ");
}

// The phone line: "Overdue for 42 days" / "Due in 10 days (03/01)".
export function nextCompactText(
  item: MaintenanceItem,
  ctx: MaintenanceTextContext,
): { tone: MaintenanceTone; value: string } {
  const { languageTag, t } = ctx;
  const { next } = item;

  if (!next) {
    return { tone: "default", value: t("routines.maintenance.noNext") };
  }

  if (next.state === "OVERDUE") {
    const days = next.daysOverdue ?? 0;

    return {
      tone: "danger",
      value: t(pluralKey("routines.maintenance.overdueFor", days), {
        count: days,
      }),
    };
  }

  const days = next.daysUntil ?? 0;
  const date = formatDayMonth(next.dueDate, languageTag);

  return {
    tone: days <= SOON_DAYS ? "warning" : "default",
    value:
      days === 0
        ? t("routines.maintenance.dueTodayDate", { date })
        : t(pluralKey("routines.maintenance.dueInDate", days), {
            count: days,
            date,
          }),
  };
}

// The "next time" cell: the words say how close it is, the tone repeats it ("Overdue for 42 days", "Due in 10 days").
export function nextText(
  item: MaintenanceItem,
  ctx: MaintenanceTextContext,
): { sub?: string; tone: MaintenanceTone; value: string } {
  const { languageTag, t } = ctx;
  const { next } = item;

  if (!next) {
    return { tone: "default", value: t("routines.maintenance.noNext") };
  }

  const date = formatFullDay(next.dueDate, languageTag);

  if (next.state === "OVERDUE") {
    const days = next.daysOverdue ?? 0;

    return {
      sub: t("routines.maintenance.was", { date }),
      tone: "danger",
      value: t(pluralKey("routines.maintenance.overdueFor", days), {
        count: days,
      }),
    };
  }

  const days = next.daysUntil ?? 0;
  const tone: MaintenanceTone = days <= SOON_DAYS ? "warning" : "default";

  return {
    sub: date,
    tone,
    value:
      days === 0
        ? t("routines.maintenance.dueToday")
        : t(pluralKey("routines.maintenance.dueIn", days), { count: days }),
  };
}

export function sectionCount(count: number, t: Translate): string {
  return t(pluralKey("routines.maintenance.count", count), { count });
}

export function sectionLabel(
  key: MaintenanceSectionKey,
  count: number,
  t: Translate,
): string {
  return t("routines.maintenance.sectionLabel", {
    count,
    title: t(SECTION_TITLES[key]).toLocaleUpperCase(),
  });
}

export function sectionTitle(key: MaintenanceSectionKey, t: Translate): string {
  return t(SECTION_TITLES[key]);
}
