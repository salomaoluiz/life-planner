import {
  RoutineDayPeriod,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import {
  isoWeekday,
  nextDueDates,
  ScheduledTask,
} from "@domain/services/routine/routineSchedule";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

export interface SummaryContext {
  languageTag: string;
  t: Translate;
}

export type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

type DayKey = "1" | "2" | "3" | "4" | "5" | "6" | "7";

const PERIOD_KEYS: Record<RoutineDayPeriod, TranslationKeys> = {
  AFTERNOON: "routines.time.afternoon",
  EVENING: "routines.time.evening",
  MORNING: "routines.time.morning",
};

// "Dec 21" / "21 dez": day and short month in the order of the language, no dots.
export function formatMonthDay(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const parts = new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(year, month - 1, date)));
  const dayText = parts.find((part) => part.type === "day")?.value ?? "";
  const monthText = (
    parts.find((part) => part.type === "month")?.value ?? ""
  ).replace(/\./g, "");
  const dayFirst =
    parts.findIndex((part) => part.type === "day") <
    parts.findIndex((part) => part.type === "month");

  return dayFirst ? `${dayText} ${monthText}` : `${monthText} ${dayText}`;
}

// "Mon Dec 28" / "seg 28 dez".
export function formatWeekdayDay(day: string, ctx: SummaryContext): string {
  const weekday = ctx.t(
    `routines.weekday.short.${dayKey(isoWeekday(day))}` as TranslationKeys,
  );

  return `${weekday} ${formatMonthDay(day, ctx.languageTag)}`;
}

// "Mon 28" / "seg 28": the short weekday and the day of the month (spec 175, the rotation chips).
export function formatWeekdayNumber(day: string, ctx: SummaryContext): string {
  const weekday = ctx.t(
    `routines.weekday.short.${dayKey(isoWeekday(day))}` as TranslationKeys,
  );

  return `${weekday} ${Number(day.slice(8, 10))}`;
}

// Spec 173 FR 25: the line under the summary in the task form. "Next: today, Wed 23, Fri 25" for dated tasks,
// "Week of Mon-Sun" for X times a week, "Disappears after that day" for a one-time task.
export function routineDetailLine(
  task: ScheduledTask,
  today: string,
  ctx: SummaryContext,
): string {
  const { t } = ctx;

  if (task.frequency.kind === "TIMES_PER_WEEK") {
    return t("routines.task.weekRange");
  }

  if (task.frequency.kind === "ONCE") {
    return t("routines.task.onceHint");
  }

  const dates = nextDueDates(task, today, 3);

  if (dates.length === 0) {
    return t("routines.task.nextNone");
  }

  const horizon = Date.parse(`${today}T00:00:00Z`) + 6 * 86_400_000;
  const labels = dates.map((date) => {
    if (date === today) {
      return t("routines.task.nextToday");
    }

    if (Date.parse(`${date}T00:00:00Z`) <= horizon) {
      const weekday = t(
        `routines.weekday.short.${dayKey(isoWeekday(date))}` as TranslationKeys,
      );

      return `${weekday} ${Number(date.slice(8, 10))}`;
    }

    return formatMonthDay(date, ctx.languageTag);
  });

  return t("routines.task.next", { dates: labels.join(", ") });
}

// Spec 173 FR 25: the frequency line of a task (the time is added by `routineSummaryLine`).
export function routineFrequencySummary(
  frequency: TaskFrequency,
  startDate: string,
  ctx: SummaryContext,
): string {
  const { t } = ctx;
  const dayOfMonth = Number(startDate.slice(8, 10));

  if (frequency.kind === "ONCE") {
    return t("routines.summary.once", {
      date: formatWeekdayDay(startDate, ctx),
    });
  }

  if (frequency.kind === "TIMES_PER_WEEK") {
    return t(
      pluralKey("routines.summary.timesPerWeek", frequency.timesPerWeek),
      {
        count: frequency.timesPerWeek,
      },
    );
  }

  switch (frequency.unit) {
    case "DAY":
      return frequency.interval === 1
        ? t("routines.summary.everyDay")
        : t("routines.summary.everyDays", { count: frequency.interval });
    case "MONTH":
      return frequency.interval === 1
        ? t("routines.summary.everyMonth", { day: dayOfMonth })
        : t("routines.summary.everyMonths", {
            count: frequency.interval,
            day: dayOfMonth,
          });
    case "WEEK":
      return frequency.interval === 1
        ? weekdaysText(frequency.weekdays, t)
        : t("routines.summary.everyWeeks", {
            count: frequency.interval,
            days: frequency.weekdays
              .map((day) =>
                t(`routines.weekday.on.${dayKey(day)}` as TranslationKeys),
              )
              .join(", "),
          });
    case "YEAR": {
      const date = formatMonthDay(startDate, ctx.languageTag);

      return frequency.interval === 1
        ? t("routines.summary.everyYear", { date })
        : t("routines.summary.everyYears", {
            count: frequency.interval,
            date,
          });
    }
  }
}

// "Mon, Wed, Fri · 20:00".
export function routineSummaryLine(
  task: { frequency: TaskFrequency; startDate: string; time: TaskTime },
  ctx: SummaryContext,
): string {
  return [
    routineFrequencySummary(task.frequency, task.startDate, ctx),
    routineTimeLabel(task.time, ctx.t),
  ].join(" · ");
}

export function routineTimeLabel(time: TaskTime, t: Translate): string {
  if (time.kind === "EXACT") {
    return time.time;
  }

  return time.kind === "PERIOD"
    ? t(PERIOD_KEYS[time.period])
    : t("routines.time.any");
}

// The weekday names the summary lists ("Mon, Wed, Fri").
export function weekdaysText(weekdays: number[], t: Translate): string {
  return weekdays
    .map((day) => t(`routines.weekday.short.${dayKey(day)}` as TranslationKeys))
    .join(", ");
}

function dayKey(day: number): DayKey {
  return String(day) as DayKey;
}
