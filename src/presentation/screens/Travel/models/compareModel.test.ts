import { TripStatus } from "@domain/entities/travel/TripEntities";
import { TripCompare } from "@domain/entities/travel/TripReportEntities";

import {
  chipTag,
  compareRows,
  MAX_COMPARED,
  toggleSelection,
} from "./compareModel";

const labels = {
  budgetUsed: "Budget used",
  categoryPerDay: (amount: string) => `${amount}/day`,
  days: "Days",
  highest: "highest",
  lowest: "lowest",
  noCategory: "No category",
  perDay: "Per day",
  perPerson: "Per person",
  perPersonDay: "Per person per day",
  total: "Total",
  travelers: "Travelers",
};
const format = {
  money: (cents: number) => `R$ ${cents / 100}`,
  percent: (bp: number) => `${bp / 100}%`,
};
const compare: TripCompare = {
  categories: [
    {
      amounts: { a: 1000, b: 400 },
      key: "transport",
      marks: { highest: "a", lowest: "b" },
      name: "Transport",
      perDay: { a: 100, b: 80 },
    },
    {
      amounts: { a: 50, b: 50 },
      key: "",
      marks: null,
      name: null,
      perDay: { a: 5, b: 10 },
    },
  ],
  marks: {
    budgetUsedBp: null,
    perDay: { highest: "a", lowest: "b" },
    total: { highest: "a", lowest: "b" },
  },
  trips: [
    {
      budgetUsedBp: 9500,
      days: 10,
      id: "a",
      name: "A",
      partial: false,
      perDay: 200,
      perPerson: 500,
      perPersonPerDay: 50,
      status: TripStatus.DONE,
      total: 2000,
      travelers: 4,
    },
    {
      budgetUsedBp: null,
      days: 5,
      id: "b",
      name: "B",
      partial: false,
      perDay: 100,
      perPerson: 400,
      perPersonPerDay: 80,
      status: TripStatus.DONE,
      total: 500,
      travelers: 2,
    },
  ],
};

describe("toggleSelection", () => {
  it("SHOULD add a trip up to four AND ignore a fifth", () => {
    expect(toggleSelection(["a", "b"], "c")).toEqual(["a", "b", "c"]);
    const four = ["a", "b", "c", "d"];

    expect(four).toHaveLength(MAX_COMPARED);
    expect(toggleSelection(four, "e")).toEqual(four);
  });

  it("SHOULD remove a trip above two AND ignore a removal below two", () => {
    expect(toggleSelection(["a", "b", "c"], "b")).toEqual(["a", "c"]);
    expect(toggleSelection(["a", "b"], "b")).toEqual(["a", "b"]);
  });
});

describe("chipTag", () => {
  it("SHOULD mark in progress as partial AND cancelled as cancelled", () => {
    expect(chipTag(TripStatus.IN_PROGRESS)).toBe("partial");
    expect(chipTag(TripStatus.CANCELLED)).toBe("cancelled");
    expect(chipTag(TripStatus.DONE)).toBe("status");
  });
});

describe("compareRows", () => {
  const rows = compareRows(compare, ["a", "b"], labels, format);

  it("SHOULD give one row per metric AND per category, in the column order", () => {
    expect(rows.map((row) => row.id)).toEqual([
      "total",
      "days",
      "travelers",
      "perDay",
      "perPerson",
      "perPersonDay",
      "budgetUsed",
      "category-transport",
      "category-none",
    ]);
    expect(rows[0].cells.map((cell) => cell.text)).toEqual(["R$ 20", "R$ 5"]);
  });

  it("SHOULD mark the lowest and the highest with a label, never Days or Travelers", () => {
    expect(rows[0].cells[0]).toMatchObject({
      accessibilityLabel: "R$ 20 · highest",
      mark: "highest",
    });
    expect(rows[0].cells[1]).toMatchObject({ mark: "lowest" });
    expect(rows[1].cells.every((cell) => !cell.mark)).toBe(true);
    expect(rows[2].cells.every((cell) => !cell.mark)).toBe(true);
  });

  it("SHOULD show a dash WHEN a trip has no budget AND name the no-category row", () => {
    expect(rows[6].cells.map((cell) => cell.text)).toEqual(["95%", "—"]);
    expect(rows[8].label).toBe("No category");
    expect(rows[7]).toMatchObject({ muted: true, separated: true });
    expect(rows[7].cells[0].subtext).toBe("R$ 1/day");
  });
});
