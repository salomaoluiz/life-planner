import { StockRoutineTask } from "@domain/entities/stock/StockRoutineEntities";

import { joinNames, routineTaskRows } from "./routineTaskRows";

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

const base: StockRoutineTask = {
  frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
  quantity: 0.2,
  routineColor: "#B54708",
  routineId: "r-1",
  routineName: "Mel's care",
  taskId: "t-1",
  taskName: "Give food",
  unit: "kilogram",
};

describe("routineTaskRows", () => {
  it("SHOULD build the label, the dot AND the quantity with the frequency", () => {
    const [row] = routineTaskRows([base], t, "en-US");

    expect(row).toEqual({
      dotColor: "#B54708",
      label: 'stock.routines.row {"routine":"Mel\'s care","task":"Give food"}',
      routineId: "r-1",
      taskId: "t-1",
      trailing:
        'stock.routines.line {"frequency":"routines.summary.everyDay","quantity":"200 g"}',
    });
  });

  it.each([
    [{ kind: "ONCE" as const }],
    [{ interval: 1, kind: "INTERVAL" as const, unit: "MONTH" as const }],
    [{ interval: 1, kind: "INTERVAL" as const, unit: "YEAR" as const }],
  ])(
    "SHOULD show only the quantity WHEN the frequency needs the start date (%j)",
    (frequency) => {
      expect(
        routineTaskRows([{ ...base, frequency }], t, "en-US")[0].trailing,
      ).toBe("200 g");
    },
  );

  it("SHOULD keep the weekly and the times-per-week frequencies", () => {
    expect(
      routineTaskRows(
        [{ ...base, frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 } }],
        t,
        "en-US",
      )[0].trailing,
    ).toContain("routines.summary.timesPerWeek");
  });
});

describe("joinNames", () => {
  it("SHOULD join one, two AND three names", () => {
    expect(joinNames([], "and")).toBe("");
    expect(joinNames(["A"], "and")).toBe("A");
    expect(joinNames(["A", "B"], "and")).toBe("A and B");
    expect(joinNames(["A", "B", "C"], "and")).toBe("A, B and C");
  });
});
