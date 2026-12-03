import { TranslationKeys } from "@presentation/i18n/types";

// Spec 141 section 8: the numbers behind the Reviews section. Dates are `YYYY-MM-DD` and never shift with a time zone.
const DAY_MS = 86_400_000;
const WINDOW_PRESETS = [3, 6, 12] as const;

export interface AgendaDot {
  assetId: string;
  // 0..100, the place of the day inside the window.
  left: number;
  overdue: boolean;
}

export interface ReviewBadge {
  count?: number;
  key: TranslationKeys;
  tone: "expense" | "income" | "neutral" | "warning";
}

function addDays(date: string, days: number): string {
  return new Date((toDay(date) + days) * DAY_MS).toISOString().slice(0, 10);
}

// One dot per asset along the window; a past date is drawn at the start and marked overdue.
function agendaDots(
  agenda: { assetId: string; nextReviewOn: string }[],
  today: string,
  months: number,
): AgendaDot[] {
  const total = Math.max(1, windowDays(today, months));

  return agenda.map((item) => {
    const offset = daysBetween(today, item.nextReviewOn);

    return {
      assetId: item.assetId,
      left: Math.min(98.5, Math.max(1, (offset / total) * 100)),
      overdue: offset < 0,
    };
  });
}

// "~7,5" days between two reviews.
function averageInterval(assets: number, days: number): number {
  return assets === 0 ? 0 : Math.round((days / assets) * 10) / 10;
}

// "Due in X days", "Due today", "Overdue X days" or "Never reviewed".
function badgeOf(daysUntilDue: number): ReviewBadge {
  if (daysUntilDue < 0) {
    return {
      count: Math.abs(daysUntilDue),
      key: "investment.reviews.badge.overdue",
      tone: "expense",
    };
  }
  if (daysUntilDue === 0) {
    return { key: "investment.reviews.badge.today", tone: "warning" };
  }

  return {
    count: daysUntilDue,
    key: "investment.reviews.badge.dueIn",
    tone: "income",
  };
}

function daysBetween(from: string, to: string): number {
  return toDay(to) - toDay(from);
}

function isPreset(months: number): boolean {
  return (WINDOW_PRESETS as readonly number[]).includes(months);
}

function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

// Short month names of the window, one per month.
function monthLabels(today: string, months: number, localeTag: string) {
  const [year, month] = today.split("-").map(Number);

  return Array.from({ length: months }, (_, index) =>
    new Intl.DateTimeFormat(localeTag, { month: "short", timeZone: "UTC" })
      .format(new Date(Date.UTC(year, month - 1 + index, 1)))
      .replace(".", ""),
  );
}

function toDay(date: string): number {
  return Math.round(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
}

// Calendar days between `today` and `today + months` (end of the month clamped), like the API.
function windowDays(today: string, months: number): number {
  const [year, month, day] = today.split("-").map(Number);
  const lastDay = new Date(
    Date.UTC(year, month - 1 + months + 1, 0),
  ).getUTCDate();
  const target = new Date(
    Date.UTC(year, month - 1 + months, Math.min(day, lastDay)),
  );

  return toDay(target.toISOString().slice(0, 10)) - toDay(today);
}

export {
  addDays,
  agendaDots,
  averageInterval,
  badgeOf,
  daysBetween,
  isPreset,
  localToday,
  monthLabels,
  WINDOW_PRESETS,
  windowDays,
};
