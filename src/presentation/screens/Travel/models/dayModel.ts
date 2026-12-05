import {
  TripDayAvailable,
  TripDayState,
} from "@domain/entities/travel/TripDayEntities";

// Spec 147: how the day panel is drawn. Pure: cents and basis points in, tones and bar heights out.
export type DayTone = "accent" | "error" | "warning";

export interface PaceBar {
  date: string;
  // The day number shown under the bar.
  day: string;
  // 0..100 of the strip height.
  heightPct: number;
  isFuture: boolean;
  isToday: boolean;
  spent: number;
  tone: DayTone;
}

const DAY_MS = 86_400_000;
// The allowance line sits at half of the strip, so a day twice the allowance fills it.
const LINE_PCT = 50;
const MIN_BAR_PCT = 5;
const STUB_PCT = 3;
const WARNING_PERCENT = 80;

// Every ISO day from `start` to `end`, both included.
export function eachDay(start: string, end: string): string[] {
  const days: string[] = [];

  for (let time = Date.parse(start); time <= Date.parse(end); time += DAY_MS) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }

  return days;
}

// One bar per trip day: past days and today against the allowance of today, future days an empty stub.
export function paceBars(
  day: Pick<TripDayAvailable, "allowance" | "date" | "days">,
  startDate: string,
  endDate: string,
): PaceBar[] {
  const spentOf = new Map(day.days.map((item) => [item.date, item.spent]));
  const allowance = day.allowance?.amount ?? 0;
  const biggest = Math.max(1, ...day.days.map((item) => item.spent));

  return eachDay(startDate, endDate).map((date) => {
    const isFuture = date > day.date;
    const spent = isFuture ? 0 : (spentOf.get(date) ?? 0);

    return {
      date,
      day: String(Number(date.slice(8))),
      heightPct: isFuture
        ? STUB_PCT
        : Math.max(
            MIN_BAR_PCT,
            Math.min(
              100,
              allowance > 0
                ? (spent / allowance) * LINE_PCT
                : (spent / biggest) * 100,
            ),
          ),
      isFuture,
      isToday: date === day.date,
      spent,
      tone: allowance > 0 ? toneOfSpent(spent, allowance) : "accent",
    };
  });
}

export function percentOfDay(usedBp: number): number {
  return Math.round(usedBp / 100);
}

export function toneOfSpent(spent: number, allowance: number): DayTone {
  if (spent > allowance) {
    return "error";
  }

  return spent * 100 >= allowance * WARNING_PERCENT ? "warning" : "accent";
}

export function toneOfState(state: TripDayState): DayTone {
  if (state === "OVER" || state === "EXHAUSTED") {
    return "error";
  }

  return state === "WARNING" ? "warning" : "accent";
}
