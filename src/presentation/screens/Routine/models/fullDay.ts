// Spec 185: "24/03/2027" / "03/24/2027": a calendar day as numbers, in the order of the language (the artboards' dates of the
// Maintenance screen, the task form preview and the Mark done dialog). The math is UTC so a time zone never moves the day.
export function formatFullDay(day: string, languageTag: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, date)));
}
