// A calendar day plus (or minus) whole days, in UTC math so a time zone or a DST change never moves it.
export function addDays(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, date + days))
    .toISOString()
    .slice(0, 10);
}

// Spec 173: calendar days travel as `YYYY-MM-DD`; the date picker works with local `Date`s at noon (no DST edge).
export function localToday(now: Date = new Date()): string {
  return toIsoDay(now);
}

// "dez" / "Dec": the short month of a day in a language, without the dot some locales add.
export function monthName(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, date)))
    .replace(/\./g, "");
}

// "22 dec" / "22 dez": the day and the short month of the language (spec 187: the rows of the expenses).
export function shortDay(day: string, languageTag: string): string {
  return `${day.slice(8, 10)} ${monthName(day, languageTag).toLowerCase()}`;
}

export function toIsoDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

export function toPickerDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(year, month - 1, date, 12);
}
