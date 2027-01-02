import {
  formatGoalAmount,
  goalChips,
  goalScaleFor,
  isGoalLabelValid,
  parseGoalAmount,
} from "./routineGoalAmount";
import { GOAL_PARSE_CASES } from "./routineGoalFixtures";

describe("parseGoalAmount", () => {
  it.each(GOAL_PARSE_CASES)(
    "SHOULD answer $want for $value $unit (same as the back)",
    ({ unit, value, want }) => {
      expect(parseGoalAmount(value, unit)).toEqual(want);
    },
  );

  it("SHOULD read a decimal comma for a unit with decimals", () => {
    expect(parseGoalAmount("1,5", "KM")).toEqual({ ok: true, value: 1.5 });
  });

  it("SHOULD refuse a decimal comma for a whole unit with SCALE", () => {
    expect(parseGoalAmount("1,5", "GLASSES")).toEqual({
      ok: false,
      reason: "SCALE",
    });
  });

  it("SHOULD refuse an empty or non numeric text with RANGE", () => {
    expect(parseGoalAmount("", "KM")).toEqual({ ok: false, reason: "RANGE" });
    expect(parseGoalAmount("abc", "KM")).toEqual({
      ok: false,
      reason: "RANGE",
    });
    expect(parseGoalAmount("-1", "KM")).toEqual({ ok: false, reason: "RANGE" });
  });
});

describe("goalScaleFor", () => {
  it("SHOULD be 0 for whole units AND 2 for the others", () => {
    expect(goalScaleFor("GLASSES")).toBe(0);
    expect(goalScaleFor("ML")).toBe(0);
    expect(goalScaleFor("KM")).toBe(2);
    expect(goalScaleFor("CUSTOM")).toBe(2);
  });
});

describe("goalChips", () => {
  it("SHOULD multiply the step by 1, 2, 3 AND 5 exactly", () => {
    expect(goalChips(0.5)).toEqual([0.5, 1, 1.5, 2.5]);
    expect(goalChips(1)).toEqual([1, 2, 3, 5]);
    expect(goalChips(0.1)).toEqual([0.1, 0.2, 0.3, 0.5]);
  });
});

describe("formatGoalAmount", () => {
  it("SHOULD use the decimal comma in pt-BR AND the point in en-US", () => {
    expect(formatGoalAmount(2.5, "pt-BR")).toBe("2,5");
    expect(formatGoalAmount(2.5, "en-US")).toBe("2.5");
    expect(formatGoalAmount(8, "pt-BR")).toBe("8");
  });
});

describe("isGoalLabelValid", () => {
  it("SHOULD need a 1-20 character label only for CUSTOM", () => {
    expect(isGoalLabelValid("KM", undefined)).toBe(true);
    expect(isGoalLabelValid("CUSTOM", "  ")).toBe(false);
    expect(isGoalLabelValid("CUSTOM", "rounds")).toBe(true);
    expect(isGoalLabelValid("CUSTOM", "x".repeat(21))).toBe(false);
  });
});
