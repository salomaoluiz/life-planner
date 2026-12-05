import {
  addLine,
  barShares,
  BudgetFormState,
  formError,
  formFromResult,
  formTotal,
  lineStatus,
  MAX_BUDGET_LINES,
  moveLine,
  removeLine,
  setLineAmount,
  toSaveLines,
} from "./budgetModel";

const food = {
  archived: false,
  color: "#111111",
  icon: "food",
  id: "food",
  name: "Food",
};
const empty: BudgetFormState = { lines: [], otherAmount: null };

describe("budget form", () => {
  it("SHOULD add a line with no amount, never twice AND never past 30 lines", () => {
    const once = addLine(empty, food);

    expect(once.lines).toEqual([
      expect.objectContaining({ amount: 0, categoryId: "food" }),
    ]);
    expect(addLine(once, food)).toBe(once);

    const full = {
      ...empty,
      lines: Array.from({ length: MAX_BUDGET_LINES }, (_, index) => ({
        ...once.lines[0],
        categoryId: `c${index}`,
      })),
    };

    expect(addLine(full, food)).toBe(full);
  });

  it("SHOULD set an amount, remove AND move a line keeping the order", () => {
    let state = addLine(addLine(empty, food), { ...food, id: "tours" });

    state = setLineAmount(state, "tours", 5000);
    state = moveLine(state, 1, -1);

    expect(state.lines.map((line) => line.categoryId)).toEqual([
      "tours",
      "food",
    ]);
    expect(toSaveLines(state)).toEqual([
      { amount: 5000, categoryId: "tours" },
      { amount: 0, categoryId: "food" },
    ]);
    expect(removeLine(state, "food").lines).toHaveLength(1);
  });

  it("SHOULD total the lines with Others AND flag an empty budget or a line with no amount", () => {
    expect(formError(empty)).toBe("empty");
    expect(formError({ lines: [], otherAmount: 100 })).toBeNull();

    const state = setLineAmount(addLine(empty, food), "food", 800000);

    expect(formTotal({ ...state, otherAmount: 150000 })).toBe(950000);
    expect(formError(addLine(state, { ...food, id: "bus" }))).toBe("amount");
  });

  it("SHOULD build the form from a result AND tolerate a missing budget", () => {
    expect(formFromResult(undefined)).toEqual(empty);
    expect(
      formFromResult({
        budget: {
          lines: [
            {
              amount: 400,
              categoryId: "food",
              childHint: [],
              estimated: 0,
              id: "l1",
              planned: 0,
              position: 0,
              restOfSubtree: false,
              spent: 0,
              state: "OK",
              usedBp: 0,
            },
          ],
          other: {
            amount: 50,
            estimated: 0,
            planned: 0,
            spent: 0,
            state: "OK",
            usedBp: 0,
          },
          total: {
            amount: 450,
            approxMissing: 0,
            estimated: 0,
            planned: 0,
            remaining: 450,
            spent: 0,
            state: "OK",
            usedBp: 0,
          },
          updatedAt: "x",
        },
        categories: [food],
        readOnly: false,
      }),
    ).toEqual({
      lines: [
        {
          amount: 400,
          archived: false,
          categoryId: "food",
          icon: "food",
          name: "Food",
          tint: "#111111",
        },
      ],
      otherAmount: 50,
    });
  });
});

describe("budget progress text", () => {
  const base = { amount: 10000, planned: 0, spent: 5800, state: "OK" as const };

  it("SHOULD say the percent used, the planned amount, the excess or the credit", () => {
    expect(lineStatus({ ...base, usedBp: 5800 })).toEqual({
      key: "travel.budget.used",
      percent: 58,
    });
    expect(
      lineStatus({ ...base, planned: 3800, state: "WARNING", usedBp: 9600 }),
    ).toEqual({
      amountCents: 3800,
      key: "travel.budget.usedPlanned",
      percent: 96,
    });
    expect(
      lineStatus({ ...base, spent: 10420, state: "OVER", usedBp: 10420 }),
    ).toEqual({ amountCents: 420, key: "travel.budget.over" });
    expect(lineStatus({ ...base, spent: -2000, usedBp: 0 })).toEqual({
      amountCents: 2000,
      key: "travel.budget.credit",
    });
  });

  it("SHOULD give the bar shares of the spent and the planned parts, 0 without an amount", () => {
    expect(barShares({ amount: 10000, planned: 2500, spent: 5000 })).toEqual({
      consumedPct: 50,
      plannedPct: 25,
    });
    expect(barShares({ amount: null, planned: 1, spent: 1 })).toEqual({
      consumedPct: 0,
      plannedPct: 0,
    });
    expect(barShares({ amount: 100, planned: 0, spent: -50 }).consumedPct).toBe(
      0,
    );
  });
});
