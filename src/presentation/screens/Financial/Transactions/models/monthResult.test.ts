import { hasProjected, monthResultCents } from "./monthResult";

const REAL = { expenseCents: 198000, incomeCents: 0 };

describe("monthResultCents", () => {
  it("SHOULD be the real balance WHEN nothing is projected", () => {
    expect(
      monthResultCents({
        ...REAL,
        projectedExpenseCents: 0,
        projectedIncomeCents: 0,
      }),
    ).toBe(-198000);
  });

  it("SHOULD add the projected income and subtract the projected expense", () => {
    expect(
      monthResultCents({
        ...REAL,
        projectedExpenseCents: 1342410,
        projectedIncomeCents: 1611058,
      }),
    ).toBe(70648);
  });

  it("SHOULD be negative WHEN the projected expense is larger", () => {
    expect(
      monthResultCents({
        expenseCents: 0,
        incomeCents: 0,
        projectedExpenseCents: 500,
        projectedIncomeCents: 100,
      }),
    ).toBe(-400);
  });
});

describe("hasProjected", () => {
  it("SHOULD be true only WHEN one projected figure is not zero", () => {
    expect(
      hasProjected({ projectedExpenseCents: 0, projectedIncomeCents: 0 }),
    ).toBe(false);
    expect(
      hasProjected({ projectedExpenseCents: 1, projectedIncomeCents: 0 }),
    ).toBe(true);
  });
});
