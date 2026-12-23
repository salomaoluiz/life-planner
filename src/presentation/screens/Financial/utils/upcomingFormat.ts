import { Tone } from "@components/utils/tones";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { TranslationKeys } from "@presentation/i18n/types";

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// An ISO instant as "5 de jan".
function dayMonth(iso: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

// An ISO instant as "05/01".
function dayMonthNumeric(iso: string): string {
  const date = new Date(iso);

  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthDate(month: string): Date {
  const [year, value] = month.split("-").map(Number);

  return new Date(year, value - 1, 1);
}

// `YYYY-MM` as "janeiro".
function monthLong(month: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { month: "long" }).format(
    monthDate(month),
  );
}

// `YYYY-MM` as "jan".
function monthShort(month: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { month: "short" })
    .format(monthDate(month))
    .replace(".", "");
}

// `YYYY-MM` as "jan/2027".
function monthShortYear(month: string, languageTag: string): string {
  const date = monthDate(month);
  const name = new Intl.DateTimeFormat(languageTag, { month: "short" })
    .format(date)
    .replace(".", "");

  return `${name}/${date.getFullYear()}`;
}

// `YYYY-MM` as "janeiro de 2027" / "January 2027", first letter upper-cased.
function monthTitle(month: string, languageTag: string): string {
  const text = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    year: "numeric",
  }).format(monthDate(month));

  return text.charAt(0).toUpperCase() + text.slice(1);
}

function upcomingFilterKey(source: UpcomingInboxSource): TranslationKeys {
  if (source === "FINANCING") {
    return "financial.inbox.upcoming.filter.financing";
  }

  return source === "GOAL"
    ? "financial.inbox.upcoming.filter.goal"
    : "financial.inbox.upcoming.filter.reinvestment";
}

function upcomingPillKey(source: UpcomingInboxSource): TranslationKeys {
  if (source === "FINANCING") {
    return "financial.inbox.upcoming.pill.financing";
  }

  return source === "GOAL"
    ? "financial.inbox.upcoming.pill.goal"
    : "financial.inbox.upcoming.pill.reinvestment";
}

// Spec 172: the three origins of an upcoming item wear existing tones (financing = accent, goal = income,
// reinvestment = warning), so the card, the dots and the bars of the origin agree.
function upcomingTone(source: UpcomingInboxSource): Tone {
  if (source === "FINANCING") {
    return "accent";
  }

  return source === "GOAL" ? "income" : "warning";
}

export {
  capitalize,
  dayMonth,
  dayMonthNumeric,
  monthLong,
  monthShort,
  monthShortYear,
  monthTitle,
  upcomingFilterKey,
  upcomingPillKey,
  upcomingTone,
};
