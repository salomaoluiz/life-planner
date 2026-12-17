import {
  PlannedTrip,
  Trip,
  TripStatus,
} from "@domain/entities/travel/TripEntities";

const DAY_MS = 86_400_000;

export type Countdown =
  | { count: number; kind: "toGo" }
  | { day: number; kind: "day"; total: number }
  | { kind: "today" }
  | { kind: "tomorrow" };

export type SuggestionWhen =
  | { count: number; kind: "ago" }
  | { kind: "today" }
  | { kind: "yesterday" };

// FR 22 and the countdown copy: before the start "N days to go" ("Tomorrow" at 1, "Today" at 0), during the trip
// "Day X of Y", after it nothing. Only a trip that is not done or cancelled counts down.
function countdownOf(
  trip: Pick<Trip, "endDate" | "startDate" | "status">,
  today: string,
): Countdown | null {
  if (
    trip.status === TripStatus.DONE ||
    trip.status === TripStatus.CANCELLED ||
    trip.status === TripStatus.IDEA ||
    !trip.startDate ||
    !trip.endDate
  ) {
    return null;
  }

  const toStart = daysBetween(today, trip.startDate);

  if (toStart > 1) {
    return { count: toStart, kind: "toGo" };
  }
  if (toStart === 1) {
    return { kind: "tomorrow" };
  }
  if (daysBetween(today, trip.endDate) < 0) {
    return null;
  }

  return toStart === 0
    ? { kind: "today" }
    : {
        day: -toStart + 1,
        kind: "day",
        total: durationDays(trip),
      };
}

// A day `YYYY-MM-DD` as a UTC timestamp: day arithmetic never meets a time zone or a DST change.
function dayNumber(day: string): number {
  const [year, month, date] = day.split("-").map(Number);

  return Date.UTC(year, month - 1, date) / DAY_MS;
}

// Whole days from `from` to `to` (negative when `to` is before `from`).
function daysBetween(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}

// Days of the trip, counting both ends (a one day trip lasts 1 day); 0 when the dates are not set (an idea).
function durationDays(trip: Pick<Trip, "endDate" | "startDate">): number {
  if (!trip.startDate || !trip.endDate) {
    return 0;
  }

  return daysBetween(trip.startDate, trip.endDate) + 1;
}

// One day with its year unless it is in the current year.
function formatDay(day: string, languageTag: string, today: string): string {
  return formatDayText(day, languageTag, day.slice(0, 4) !== today.slice(0, 4));
}

// Day and short month in the order of the language ("12 abr", "Apr 12"), with the year after them when asked.
function formatDayText(
  day: string,
  languageTag: string,
  showYear: boolean,
): string {
  const [y, m, d] = day.split("-").map(Number);
  const parts = new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(y, m - 1, d)));
  const dayText = parts.find((part) => part.type === "day")?.value ?? "";
  const monthText = (
    parts.find((part) => part.type === "month")?.value ?? ""
  ).replace(/\./g, "");
  const dayFirst =
    parts.findIndex((part) => part.type === "day") <
    parts.findIndex((part) => part.type === "month");
  const text = dayFirst ? `${dayText} ${monthText}` : `${monthText} ${dayText}`;

  if (!showYear) {
    return text;
  }

  return dayFirst ? `${text} ${y}` : `${text}, ${y}`;
}

// "12 Apr – 26 Apr 2027" (en-US: "Apr 12 – Apr 26, 2027"): short months, the year only once and omitted when both
// dates are in the current year.
function formatRange(
  trip: Pick<Trip, "endDate" | "startDate">,
  languageTag: string,
  today: string,
): string {
  if (!trip.startDate || !trip.endDate) {
    return "";
  }

  const year = Number(today.slice(0, 4));
  const startYear = Number(trip.startDate.slice(0, 4));
  const endYear = Number(trip.endDate.slice(0, 4));

  if (startYear === year && endYear === year) {
    return `${formatDayText(trip.startDate, languageTag, false)} – ${formatDayText(trip.endDate, languageTag, false)}`;
  }

  return startYear === endYear
    ? `${formatDayText(trip.startDate, languageTag, false)} – ${formatDayText(trip.endDate, languageTag, true)}`
    : `${formatDayText(trip.startDate, languageTag, true)} – ${formatDayText(trip.endDate, languageTag, true)}`;
}

// The caller's local day, the `today` the API needs for the status suggestion.
function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const date = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${date}`;
}

// "The trip started {{when}}" / "The return was {{when}}": days since the start or the end of the trip.
function suggestionWhen(
  trip: Pick<PlannedTrip, "endDate" | "startDate">,
  suggested: TripStatus,
  today: string,
): SuggestionWhen {
  const reference =
    suggested === TripStatus.IN_PROGRESS ? trip.startDate : trip.endDate;
  const days = daysBetween(reference, today);

  if (days <= 0) {
    return { kind: "today" };
  }

  return days === 1 ? { kind: "yesterday" } : { count: days, kind: "ago" };
}

// A day as a `Date` at local noon, for the date picker (it works in local time).
function toPickerDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(year, month - 1, date, 12);
}

export {
  countdownOf,
  daysBetween,
  durationDays,
  formatDay,
  formatRange,
  localToday,
  suggestionWhen,
  toPickerDate,
};
