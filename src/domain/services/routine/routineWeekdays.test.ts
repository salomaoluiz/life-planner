import {
  ALL_WEEKDAYS,
  collapseFrequency,
  normalizeWeekdays,
  toggleWeekday,
} from "./routineWeekdays";

describe("collapseFrequency", () => {
  it("SHOULD turn seven weekdays every week into every day", () => {
    expect(
      collapseFrequency({
        interval: 1,
        kind: "INTERVAL",
        unit: "WEEK",
        weekdays: ALL_WEEKDAYS,
      }),
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "DAY" });
  });

  it("SHOULD keep seven weekdays every 2 weeks AND other shapes", () => {
    const biweekly = {
      interval: 2,
      kind: "INTERVAL" as const,
      unit: "WEEK" as const,
      weekdays: ALL_WEEKDAYS,
    };

    expect(collapseFrequency(biweekly)).toBe(biweekly);
    expect(collapseFrequency({ kind: "ONCE" })).toEqual({ kind: "ONCE" });
  });
});

describe("normalizeWeekdays", () => {
  it("SHOULD sort, dedupe and drop values out of 1..7", () => {
    expect(normalizeWeekdays([5, 1, 5, 0, 8, 3])).toEqual([1, 3, 5]);
  });
});

describe("toggleWeekday", () => {
  it("SHOULD add a missing day AND remove a present one", () => {
    expect(toggleWeekday([1, 3], 2)).toEqual([1, 2, 3]);
    expect(toggleWeekday([1, 3], 3)).toEqual([1]);
  });
});
