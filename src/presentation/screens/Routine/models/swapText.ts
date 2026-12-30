import { TaskTime } from "@domain/entities/routine/RoutineEntities";
import { addDays } from "@domain/services/routine/routineSchedule";
import { TranslationKeys } from "@presentation/i18n/types";

import { routineTimeLabel, Translate } from "./routineSummary";

// Spec 177: "today 20:00", "tomorrow morning", "Fri 25 any time": the day of an occurrence and its time, in one phrase.
export function occurrenceWhen(input: {
  dueDate: string;
  languageTag: string;
  t: Translate;
  time: TaskTime;
  today: string;
}): string {
  const { dueDate, t, today } = input;
  const time = routineTimeLabel(input.time, t).toLowerCase();

  if (dueDate === today) {
    return t("routines.swap.when.today", { time });
  }

  if (dueDate === addDays(today, 1)) {
    return t("routines.swap.when.tomorrow", { time });
  }

  return t("routines.swap.when.date" as TranslationKeys, {
    date: shortDay(dueDate, t),
    time,
  });
}

// "Fri 25" / "sex 25": the weekday and the day of the month (the same short date as the rows of Today).
export function shortDay(day: string, t: Translate): string {
  const [year, month, date] = day.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  const key = String(weekday === 0 ? 7 : weekday);

  return `${t(`routines.weekday.short.${key}` as TranslationKeys)} ${date}`;
}
