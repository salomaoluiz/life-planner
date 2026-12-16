import { SavingsGoal } from "@domain/entities/travel/TripSavingsEntities";

import {
  barShares,
  countedValue,
  dayBefore,
  formFromGoal,
  formProblem,
  monthsLeftBetween,
  percentOf,
  previewOf,
  stateTone,
  toSaveSources,
} from "./savingsModel";

const goal: SavingsGoal = {
  alreadyPaid: 380000,
  deadline: "2027-10-09",
  followBudget: true,
  id: "g1",
  left: 880000,
  monthsLeft: 11,
  percentBp: 4133,
  perMonth: 80000,
  previousMonth: null,
  readOnly: false,
  result: null,
  saved: 240000,
  sources: [
    {
      accountId: "acc-1",
      accountType: "SAVINGS",
      archived: false,
      cap: null,
      counted: 160000,
      currency: "BRL",
      id: "s1",
      kind: "ACCOUNT",
      name: "Trip piggy bank",
      rateMissing: false,
      value: 160000,
    },
    {
      archived: false,
      assetClass: "FIXED_INCOME",
      assetId: "ast-1",
      cap: null,
      counted: 80000,
      id: "s2",
      kind: "ASSET",
      name: "Trip CDB",
      rateMissing: false,
      value: 80000,
    },
  ],
  state: "ON_TRACK",
  target: 1500000,
  targetSource: "BUDGET",
  thisMonth: 45000,
  transfer: null,
};

describe("savingsModel", () => {
  it("SHOULD start a new goal following the budget with the day before the departure", () => {
    expect(
      formFromGoal(null, { budgetTotal: 1500000, startDate: "2027-10-10" }),
    ).toEqual({
      deadline: "2027-10-09",
      followBudget: true,
      sources: [],
      targetCents: 0,
    });
    expect(
      formFromGoal(null, { budgetTotal: null, startDate: "2027-03-01" }),
    ).toMatchObject({ deadline: "2027-02-28", followBudget: false });
    expect(dayBefore("2027-01-01")).toBe("2026-12-31");
  });

  it("SHOULD build the form from a stored goal (sources keep the account or asset id)", () => {
    const form = formFromGoal(goal, {
      budgetTotal: 1500000,
      startDate: "2027-10-10",
    });

    expect(form.sources.map((source) => source.id)).toEqual(["acc-1", "ast-1"]);
    expect(form.followBudget).toBe(true);
    expect(toSaveSources(form)).toEqual([
      { capAmount: null, id: "acc-1", kind: "ACCOUNT" },
      { capAmount: null, id: "ast-1", kind: "ASSET" },
    ]);
  });

  it("SHOULD count a source with the cap, never negative and nothing without a rate", () => {
    const base = {
      cap: null,
      detail: "",
      id: "a",
      kind: "ACCOUNT" as const,
      name: "A",
      rateMissing: false,
      value: 160000,
    };

    expect(countedValue({ ...base, cap: 100000 })).toBe(100000);
    expect(countedValue({ ...base, value: -5 })).toBe(0);
    expect(countedValue({ ...base, rateMissing: true })).toBe(0);
  });

  it("SHOULD give 11 months and R$ 800 per month for the spec example", () => {
    const form = formFromGoal(goal, {
      budgetTotal: 1500000,
      startDate: "2027-10-10",
    });
    const preview = previewOf(form, {
      alreadyPaid: 380000,
      budgetTotal: 1500000,
      today: "2026-12-11",
    });

    expect(preview).toMatchObject({
      left: 880000,
      monthsLeft: 11,
      perMonth: 80000,
      planOnly: false,
      saved: 240000,
      target: 1500000,
    });
    expect(monthsLeftBetween("2026-12-11", "2026-12-31")).toBe(1);
    expect(
      previewOf(
        { ...form, followBudget: false, targetCents: 880100 + 620000 },
        { alreadyPaid: 380000, budgetTotal: null, today: "2026-12-11" },
      ).perMonth,
    ).toBe(80100);
  });

  it("SHOULD be plan only without sources and ask nothing when paid + saved reach the target", () => {
    const empty = formFromGoal(null, {
      budgetTotal: null,
      startDate: "2027-10-10",
    });
    const plan = previewOf(
      { ...empty, targetCents: 1000000 },
      { alreadyPaid: 0, budgetTotal: null, today: "2026-12-11" },
    );

    expect(plan.planOnly).toBe(true);
    expect(
      previewOf(
        { ...empty, targetCents: 100 },
        { alreadyPaid: 500, budgetTotal: null, today: "2026-12-11" },
      ).perMonth,
    ).toBe(0);
  });

  it("SHOULD report the first problem of the form", () => {
    const empty = formFromGoal(null, {
      budgetTotal: null,
      startDate: "2027-10-10",
    });

    expect(formProblem(empty, "2027-10-10", null)).toBe("target");
    expect(
      formProblem({ ...empty, targetCents: 5 }, "2027-10-10", null),
    ).toBeUndefined();
    expect(
      formProblem(
        { ...empty, deadline: "2027-10-11", targetCents: 5 },
        "2027-10-10",
        null,
      ),
    ).toBe("deadline");
    expect(
      formProblem({ ...empty, followBudget: true }, "2027-10-10", null),
    ).toBe("target");
    expect(
      formProblem(
        {
          ...empty,
          sources: Array.from({ length: 11 }, (_, index) => ({
            cap: null,
            detail: "",
            id: String(index),
            kind: "ACCOUNT" as const,
            name: "n",
            rateMissing: false,
            value: 0,
          })),
          targetCents: 5,
        },
        "2027-10-10",
        null,
      ),
    ).toBe("sources");
  });

  it("SHOULD split the bar in paid, saved and left that add up to 100", () => {
    const shares = barShares(goal);

    expect(Math.round(shares.paidPct)).toBe(25);
    expect(Math.round(shares.savedPct)).toBe(16);
    expect(Math.round(shares.paidPct + shares.savedPct + shares.leftPct)).toBe(
      100,
    );
    expect(barShares({ alreadyPaid: 0, saved: 0, target: 0 }).leftPct).toBe(
      100,
    );
    expect(
      barShares({ alreadyPaid: 2000000, saved: 0, target: 1500000 }).paidPct,
    ).toBe(100);
    expect(percentOf(10400)).toBe(104);
  });

  it("SHOULD warn only for a behind goal", () => {
    expect(stateTone("BEHIND")).toBe("warning");
    expect(stateTone("ON_TRACK")).toBe("accent");
    expect(stateTone("FINISHED")).toBe("neutral");
  });
});
