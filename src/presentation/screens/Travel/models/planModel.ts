import { TripIdea } from "@domain/entities/travel/TripEntities";

import { daysBetween } from "./tripDates";

const DAY_MS = 86_400_000;
const DEFAULT_PLAN_DAYS = 7;
// Spec 143 FR 2: the API refuses a trip longer than 366 days (difference between end and start).
const MAX_TRIP_DIFFERENCE_DAYS = 366;

export interface IdeaPlanPrefill {
  days: number;
  endDate: string;
  startDate: string;
  whenLabel: string;
}

export type PlanDatesProblem = "invalid" | "missing" | "tooLong";

function addDays(day: string, amount: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const time = Date.UTC(year, month - 1, date) + amount * DAY_MS;

  return new Date(time).toISOString().slice(0, 10);
}

// Spec 164 FR 14: a when with a month suggests the 1st of that month and the stored duration (or 7 days).
function ideaPlanPrefill(
  idea: Pick<TripIdea, "durationDays" | "whenMonth" | "whenYear"> | undefined,
  languageTag: string,
): IdeaPlanPrefill | null {
  const year = idea?.whenYear ?? null;
  const month = idea?.whenMonth ?? null;

  if (year === null || month === null) {
    return null;
  }

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const days = idea?.durationDays ?? DEFAULT_PLAN_DAYS;
  const whenLabel = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  return {
    days,
    endDate: addDays(startDate, days - 1),
    startDate,
    whenLabel,
  };
}

// Spec 143 FR 2, 164 FR 14: what the plan modal refuses before asking the API.
function planDatesProblem(
  startDate?: string,
  endDate?: string,
): null | PlanDatesProblem {
  if (!startDate || !endDate) {
    return "missing";
  }
  if (endDate < startDate) {
    return "invalid";
  }

  return daysBetween(startDate, endDate) > MAX_TRIP_DIFFERENCE_DAYS
    ? "tooLong"
    : null;
}

// Days of a planned trip, counting both ends (0 when the dates are missing or inverted).
function planDurationDays(startDate?: string, endDate?: string): number {
  if (!startDate || !endDate || endDate < startDate) {
    return 0;
  }

  return daysBetween(startDate, endDate) + 1;
}

export { addDays, ideaPlanPrefill, planDatesProblem, planDurationDays };
