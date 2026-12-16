import { TripReport } from "@domain/entities/travel/TripReportEntities";

import { categoryRows, percentLabel, reportBars } from "./reportModel";

function report(overrides: Partial<TripReport> = {}): TripReport {
  return {
    budget: null,
    categories: [
      {
        amount: 1000,
        bp: 6000,
        categoryId: "root",
        children: [
          { amount: 600, categoryId: "air" },
          { amount: 400, categoryId: "hidden" },
        ],
      },
      { amount: 500, bp: 4000, categoryId: null, children: [] },
    ],
    closedAt: null,
    currencies: [],
    days: [
      { amount: 100, date: "2027-04-12" },
      { amount: 300, date: "2027-04-13" },
    ],
    exchangeResult: null,
    iofPaid: 0,
    lookups: {
      categories: [
        {
          color: "#111",
          icon: "plane",
          id: "root",
          name: "Transport",
          parentId: null,
        },
        { color: "#222", icon: "x", id: "air", name: "Air", parentId: "root" },
      ],
      users: [],
    },
    partial: true,
    payers: [],
    phases: { after: 0, before: 900, during: 400, duringPerDay: 100 },
    summary: {
      approxMissing: 0,
      averageSoFar: null,
      days: 3,
      estimated: 0,
      perDay: 0,
      perPerson: 0,
      perPersonPerDay: 0,
      plannedStillToCome: 0,
      total: 0,
    },
    trip: {
      currency: null,
      endDate: "2027-04-14",
      id: "t1",
      name: "Trip",
      startDate: "2027-04-12",
      status: "IN_PROGRESS" as never,
      travelerCount: 2,
    },
    ...overrides,
  };
}

describe("reportBars", () => {
  it("SHOULD put Before first, every trip day AND After last", () => {
    const bars = reportBars(report(), "2027-04-13");

    expect(bars.map((bar) => bar.key)).toEqual([
      "before",
      "2027-04-12",
      "2027-04-13",
      "2027-04-14",
      "after",
    ]);
    expect(bars[0]).toMatchObject({ phase: "BEFORE", tone: "warning" });
  });

  it("SHOULD scale so that the average fills half, with a stub for days to come", () => {
    const bars = reportBars(report(), "2027-04-13");

    expect(bars[1].heightPct).toBe(50);
    expect(bars[2]).toMatchObject({ heightPct: 100, isToday: true });
    expect(bars[3]).toMatchObject({ heightPct: 3, isFuture: true });
    expect(bars[0].heightPct).toBe(100);
  });

  it("SHOULD scale by the biggest bar WHEN there is no average", () => {
    const bars = reportBars(
      report({ phases: { after: 0, before: 0, during: 0, duringPerDay: 0 } }),
      "2027-04-14",
    );

    expect(bars[2].heightPct).toBe(100);
    expect(bars[1].heightPct).toBeCloseTo(33.3, 0);
  });
});

describe("categoryRows", () => {
  it("SHOULD name the roots from the lookups AND leave out unreadable children", () => {
    const rows = categoryRows(report());

    expect(rows[0]).toMatchObject({
      id: "root",
      name: "Transport",
      tint: "#111",
    });
    expect(rows[0].children).toEqual([{ amount: 600, id: "air", name: "Air" }]);
    expect(rows[1]).toMatchObject({ id: null, name: null });
  });
});

describe("percentLabel", () => {
  it("SHOULD round basis points to a percent", () => {
    expect(percentLabel(3644)).toBe("36%");
    expect(percentLabel(91)).toBe("1%");
  });
});
