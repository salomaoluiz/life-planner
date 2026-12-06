import {
  TripReport,
  TripReportCategoryLookup,
} from "@domain/entities/travel/TripReportEntities";

import { eachDay } from "./dayModel";

export interface ReportBar {
  amount: number;
  // The day number under the bar ("Before" and "After" are named by the view).
  date?: string;
  heightPct: number;
  isFuture: boolean;
  isToday: boolean;
  key: string;
  phase?: "AFTER" | "BEFORE";
  tone: ReportBarTone;
}

// Spec 148: how the report is drawn. Pure: cents and basis points in, rows and bar heights out.
export type ReportBarTone = "accent" | "warning";

export interface ReportCategoryRow {
  amount: number;
  bp: number;
  children: { amount: number; id: string; name: string }[];
  icon?: string;
  // `null` is "No category" (the view names it).
  id: null | string;
  name: null | string;
  // The stored look of the category (user data).
  tint?: string;
}

// How many budget lines and root categories the phone shows before "See all".
export const REPORT_PREVIEW_COMPACT = { budget: 3, categories: 4 };

const MIN_BAR_PCT = 5;
const STUB_PCT = 3;
// The dashed line sits at half of the strip: a day that costs twice the average fills it.
const AVERAGE_LINE = 2;

// The roots of the report with their names, colors and children (a child the caller cannot read is left out).
export function categoryRows(report: TripReport): ReportCategoryRow[] {
  const lookup = new Map<string, TripReportCategoryLookup>(
    report.lookups.categories.map((category) => [category.id, category]),
  );

  return report.categories.map((category) => {
    const root = category.categoryId
      ? lookup.get(category.categoryId)
      : undefined;

    return {
      amount: category.amount,
      bp: category.bp,
      children: category.children.flatMap((child) => {
        const found = lookup.get(child.categoryId);

        return found
          ? [{ amount: child.amount, id: child.categoryId, name: found.name }]
          : [];
      }),
      icon: root?.icon,
      id: category.categoryId,
      name: root?.name ?? null,
      tint: root?.color,
    };
  });
}

export function percentLabel(bp: number): string {
  return `${Math.round(bp / 100)}%`;
}

// One bar per trip day (a stub for the days to come), then "Before" at the left and "After" at the right.
export function reportBars(report: TripReport, today: string): ReportBar[] {
  const spentOf = new Map(report.days.map((day) => [day.date, day.amount]));
  const average = report.phases.duringPerDay;
  const biggest = Math.max(
    1,
    report.phases.before,
    report.phases.after,
    ...report.days.map((day) => day.amount),
  );
  const scale = average > 0 ? average * AVERAGE_LINE : biggest;

  function height(amount: number): number {
    return Math.max(MIN_BAR_PCT, Math.min(100, (amount / scale) * 100));
  }

  const days = eachDay(report.trip.startDate, report.trip.endDate).map(
    (date): ReportBar => {
      const isFuture = date > today;
      const amount = isFuture ? 0 : (spentOf.get(date) ?? 0);

      return {
        amount,
        date,
        heightPct: isFuture ? STUB_PCT : height(amount),
        isFuture,
        isToday: date === today,
        key: date,
        tone: "accent",
      };
    },
  );
  const before: ReportBar = {
    amount: report.phases.before,
    heightPct: height(report.phases.before),
    isFuture: false,
    isToday: false,
    key: "before",
    phase: "BEFORE",
    tone: "warning",
  };
  const after: ReportBar = {
    amount: report.phases.after,
    heightPct: height(report.phases.after),
    isFuture: today <= report.trip.endDate && report.phases.after === 0,
    isToday: false,
    key: "after",
    phase: "AFTER",
    tone: "warning",
  };

  return [before, ...days, after];
}
