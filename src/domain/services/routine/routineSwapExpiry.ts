import { addDays } from "./routineSchedule";

// Spec 177 FR 10 and 20: the label of "Expires <when>" in the viewer's zone and the client-side expiry check (the API
// answers `EXPIRED` on its own reads; the screen only hides a card a minute earlier than the refetch).
export interface ExpiryLabel {
  // The short date ("Fri 25") when the expiry is neither today nor tomorrow.
  date?: string;
  key: "date" | "today" | "tomorrow";
  // "20:00" in the viewer's zone.
  time: string;
}

export function expiryLabel(
  expiresAt: string,
  now: Date,
  languageTag: string,
  timeZone?: string,
): ExpiryLabel {
  const at = new Date(expiresAt);
  const day = dayIn(at, timeZone);
  const today = dayIn(now, timeZone);
  const time = formatter(languageTag, timeZone, {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
  }).format(at);

  if (day === today) {
    return { key: "today", time };
  }

  if (day === addDays(today, 1)) {
    return { key: "tomorrow", time };
  }

  return { date: shortDate(at, languageTag, timeZone), key: "date", time };
}

// FR 10: expired when `expiresAt <= now`.
export function isExpired(expiresAt: string, now: Date): boolean {
  return new Date(expiresAt).getTime() <= now.getTime();
}

// `YYYY-MM-DD` of an instant in a zone (an unknown zone falls back to the device zone).
function dayIn(instant: Date, timeZone?: string): string {
  const parts = new Map(
    formatter("en-CA", timeZone, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  );

  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}`;
}

function formatter(
  languageTag: string,
  timeZone: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(languageTag, { ...options, timeZone });
  } catch {
    return new Intl.DateTimeFormat(languageTag, options);
  }
}

// "Fri 25": the weekday then the day of the month in every language (the locale order would say "25 Fri").
function shortDate(
  instant: Date,
  languageTag: string,
  timeZone?: string,
): string {
  const parts = new Map(
    formatter(languageTag, timeZone, { day: "numeric", weekday: "short" })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  );

  return `${parts.get("weekday") ?? ""} ${parts.get("day") ?? ""}`
    .trim()
    .replace(/\./g, "");
}
