import { addDays } from "@domain/services/routine/routineSchedule";
import { weekOffset } from "@domain/services/routine/routineWeekNavigation";
import { TranslationKeys } from "@presentation/i18n/types";
import { monthName } from "@screens/Routine/models/dates";
import { Translate } from "@screens/Routine/models/routineSummary";

// The range plus where the week is: "this week", "3 weeks ago", "in 2 weeks".
export function weekLabel(
  from: string,
  today: string,
  languageTag: string,
  t: Translate,
): string {
  const range = weekRange(from, languageTag, t);
  const offset = weekOffset(from, today);

  if (offset === 0) {
    return `${range} · ${t("routines.week.thisWeek")}`;
  }

  const count = Math.abs(offset);
  const key = suffixKey(offset);

  return `${range} · ${t(key, { count })}`;
}

// Spec 178 FR 1 and section 8: "21 to 27 Dec" in one month, "30 Nov to 6 Dec" across two.
export function weekRange(
  from: string,
  languageTag: string,
  t: Translate,
): string {
  const to = addDays(from, 6);
  const fromDay = String(Number(from.slice(8)));
  const toDay = String(Number(to.slice(8)));
  const toMonth = monthName(to, languageTag);

  if (from.slice(0, 7) === to.slice(0, 7)) {
    return t("routines.week.range", {
      from: fromDay,
      to: `${toDay} ${toMonth}`,
    });
  }

  return t("routines.week.range", {
    from: `${fromDay} ${monthName(from, languageTag)}`,
    to: `${toDay} ${toMonth}`,
  });
}

function suffixKey(offset: number): TranslationKeys {
  const single = Math.abs(offset) === 1;

  if (offset < 0) {
    return single ? "routines.week.weekAgo" : "routines.week.weeksAgo";
  }

  return single ? "routines.week.weekAhead" : "routines.week.weeksAhead";
}
