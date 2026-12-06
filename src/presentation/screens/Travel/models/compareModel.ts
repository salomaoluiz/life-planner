import { ComparisonRow } from "@components";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  TripCompare,
  TripCompareMarks,
} from "@domain/entities/travel/TripReportEntities";

// Spec 148 FR 16 to 19: the chips and the table of the comparison. Pure: formatters and labels in, rows out.
export const MAX_COMPARED = 4;
export const MIN_COMPARED = 2;

export type ChipTag = "cancelled" | "partial" | "status";

export interface CompareFormat {
  // Cents as the money of the row (rounded on the phone).
  money: (cents: number) => string;
  percent: (bp: number) => string;
}

export interface CompareLabels {
  budgetUsed: string;
  categoryPerDay: (amount: string) => string;
  days: string;
  highest: string;
  lowest: string;
  noCategory: string;
  perDay: string;
  perPerson: string;
  perPersonDay: string;
  total: string;
  travelers: string;
}

// FR 16: an IN_PROGRESS trip compares as partial, a CANCELLED one is marked, the rest show their status.
export function chipTag(status: TripStatus): ChipTag {
  if (status === TripStatus.IN_PROGRESS) {
    return "partial";
  }

  return status === TripStatus.CANCELLED ? "cancelled" : "status";
}

// FR 17, 18: one row per metric (the lowest and the highest cell marked, never Days or Travelers), then one row per
// root category with its per-day amount below.
export function compareRows(
  compare: TripCompare,
  order: string[],
  labels: CompareLabels,
  format: CompareFormat,
): ComparisonRow[] {
  const trips = order.flatMap((id) => {
    const trip = compare.trips.find((item) => item.id === id);

    return trip ? [trip] : [];
  });

  function marked(
    row: string,
    marks: null | TripCompareMarks | undefined,
    tripId: string,
  ): "highest" | "lowest" | undefined {
    if (!marks) {
      return undefined;
    }
    if (marks.lowest === tripId) {
      return "lowest";
    }

    return marks.highest === tripId ? "highest" : undefined;
  }
  function cellOf(
    rowKey: string,
    index: number,
    tripId: string,
    text: string,
    marks: null | TripCompareMarks | undefined,
    subtext?: string,
  ) {
    const mark = marked(rowKey, marks, tripId);
    const suffix = mark ? ` · ${labels[mark]}` : "";

    return {
      accessibilityLabel: mark ? `${text}${suffix}` : undefined,
      mark,
      subtext,
      testID: `travel.compare.cell.${rowKey}.${index}`,
      text,
    };
  }

  const metrics: ComparisonRow[] = [
    {
      cells: trips.map((trip, index) =>
        cellOf(
          "total",
          index,
          trip.id,
          format.money(trip.total),
          compare.marks.total,
        ),
      ),
      id: "total",
      label: labels.total,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf("days", index, trip.id, String(trip.days), undefined),
      ),
      id: "days",
      label: labels.days,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf("travelers", index, trip.id, String(trip.travelers), undefined),
      ),
      id: "travelers",
      label: labels.travelers,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf(
          "perDay",
          index,
          trip.id,
          format.money(trip.perDay),
          compare.marks.perDay,
        ),
      ),
      id: "perDay",
      label: labels.perDay,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf(
          "perPerson",
          index,
          trip.id,
          format.money(trip.perPerson),
          compare.marks.perPerson,
        ),
      ),
      id: "perPerson",
      label: labels.perPerson,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf(
          "perPersonDay",
          index,
          trip.id,
          format.money(trip.perPersonPerDay),
          compare.marks.perPersonPerDay,
        ),
      ),
      id: "perPersonDay",
      label: labels.perPersonDay,
    },
    {
      cells: trips.map((trip, index) =>
        cellOf(
          "budgetUsed",
          index,
          trip.id,
          trip.budgetUsedBp === null ? "—" : format.percent(trip.budgetUsedBp),
          compare.marks.budgetUsedBp,
        ),
      ),
      id: "budgetUsed",
      label: labels.budgetUsed,
    },
  ];
  const categories = compare.categories.map(
    (category, rowIndex): ComparisonRow => ({
      cells: trips.map((trip, index) =>
        cellOf(
          `category${rowIndex}`,
          index,
          trip.id,
          format.money(category.amounts[trip.id] ?? 0),
          category.marks,
          labels.categoryPerDay(format.money(category.perDay[trip.id] ?? 0)),
        ),
      ),
      id: `category-${category.key || "none"}`,
      label: category.name ?? labels.noCategory,
      muted: true,
      separated: rowIndex === 0,
    }),
  );

  return [...metrics, ...categories];
}

// FR 16: toggling a chip. A fifth trip and a drop below 2 are ignored.
export function toggleSelection(selected: string[], id: string): string[] {
  if (selected.includes(id)) {
    return selected.length > MIN_COMPARED
      ? selected.filter((item) => item !== id)
      : selected;
  }

  return selected.length < MAX_COMPARED ? [...selected, id] : selected;
}
