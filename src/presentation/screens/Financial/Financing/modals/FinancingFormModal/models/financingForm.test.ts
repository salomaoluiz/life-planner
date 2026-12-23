import {
  createInitialState,
  FinancingFormState,
  isSameState,
  newFeeKey,
  rewritesSchedule,
  stateFromDetail,
  toFormParams,
  validate,
} from "./financingForm";

const valid: FinancingFormState = {
  ...createInitialState({ ownerId: "owner-1", startMonth: "2027-01" }),
  accountId: "account-1",
  categoryId: "category-1",
  installmentsText: "119",
  name: " Apartment ",
  principalCents: 17850000,
  rateText: "10,5",
};

describe("validate", () => {
  it("SHOULD accept a complete form", () => {
    expect(validate(valid)).toEqual({});
  });

  it("SHOULD flag every empty required field", () => {
    expect(
      validate(createInitialState({ ownerId: "o", startMonth: "2027-01" })),
    ).toEqual({
      account: "financial.financing.form.errorAccount",
      category: "financial.financing.form.errorCategory",
      name: "financial.financing.form.errorName",
      principal: "financial.financing.form.errorBalance",
      rate: "financial.financing.form.errorRate",
      term: "financial.financing.form.errorTerm",
    });
  });

  it.each([
    [
      "a monthly rate above 20",
      { rateText: "21", rateUnit: "MONTH" as const },
      "rate",
    ],
    ["a yearly rate above 500", { rateText: "501" }, "rate"],
    ["a bad month", { startMonth: "2027-13" }, "month"],
    ["day 0", { paymentDayText: "0" }, "day"],
    ["day 32", { paymentDayText: "32" }, "day"],
    ["601 installments", { installmentsText: "601" }, "term"],
    [
      "a term from an amortization that needs more than 600",
      { amortizationCents: 100, termKind: "amortization" as const },
      "term",
    ],
  ])("SHOULD refuse %s", (_name, change, field) => {
    expect(Object.keys(validate({ ...valid, ...change }))).toContain(field);
  });

  it("SHOULD accept a term given as the monthly amortization", () => {
    expect(
      validate({
        ...valid,
        amortizationCents: 150000,
        termKind: "amortization",
      }),
    ).toEqual({});
  });
});

describe("toFormParams", () => {
  it("SHOULD send the installments WITH the trimmed name AND only the complete fees", () => {
    const params = toFormParams({
      ...valid,
      fees: [
        { amountCents: 6230, key: "a", name: " Admin " },
        { amountCents: 0, key: "b", name: "Empty" },
        { amountCents: 100, key: "c", name: "" },
      ],
    });

    expect(params).toMatchObject({
      fees: [{ amount: 6230, name: "Admin" }],
      installments: 119,
      name: "Apartment",
      paymentDay: 10,
      principal: 17850000,
      rateUnit: "YEAR",
      rateValue: 10.5,
      startMonth: "2027-01",
    });
    expect(params).not.toHaveProperty("monthlyAmortization");
  });

  it("SHOULD send the monthly amortization instead WHEN the term is given so", () => {
    const params = toFormParams({
      ...valid,
      amortizationCents: 150000,
      termKind: "amortization",
    });

    expect(params).toMatchObject({ monthlyAmortization: 150000 });
    expect(params).not.toHaveProperty("installments");
  });
});

describe("fixed installment (spec 171)", () => {
  const fixed: FinancingFormState = {
    ...valid,
    installmentAmountCents: 300000,
    termKind: "amount",
  };

  it("SHOULD accept an amount AND refuse zero or above the limit", () => {
    expect(validate(fixed)).toEqual({});
    expect(
      Object.keys(validate({ ...fixed, installmentAmountCents: 0 })),
    ).toContain("term");
    expect(
      Object.keys(validate({ ...fixed, installmentAmountCents: 10000000001 })),
    ).toContain("term");
  });

  it("SHOULD send only the installment amount WHEN the term is the amount", () => {
    const params = toFormParams(fixed);

    expect(params).toMatchObject({ installmentAmount: 300000 });
    expect(params).not.toHaveProperty("installments");
    expect(params).not.toHaveProperty("monthlyAmortization");
  });

  it("SHOULD open a fixed installment financing on the amount option", () => {
    const state = stateFromDetail({
      fees: [],
      installmentAmount: 300000,
      installments: 87,
      termKind: "FIXED_INSTALLMENT",
    } as never);

    expect(state).toMatchObject({
      installmentAmountCents: 300000,
      termKind: "amount",
    });
  });

  it("SHOULD warn that the schedule is rebuilt WHEN the amount or the kind changes", () => {
    expect(
      rewritesSchedule({ ...fixed, installmentAmountCents: 350000 }, fixed),
    ).toBe(true);
    expect(
      rewritesSchedule({ ...fixed, termKind: "installments" }, fixed),
    ).toBe(true);
    expect(rewritesSchedule(fixed, fixed)).toBe(false);
  });
});

describe("edit helpers", () => {
  it("SHOULD rebuild the state of a detail", () => {
    const state = stateFromDetail({
      accountId: "a",
      categoryId: "c",
      fees: [{ amount: 500, id: "fee-1", name: "Admin" }],
      installments: 25,
      mode: "REDUCE_TERM",
      name: "Car",
      owner: "USER",
      ownerId: "o",
      paymentDay: 5,
      principal: 4000000,
      rateUnit: "MONTH",
      rateValue: 1.49,
      startMonth: "2027-01",
    } as never);

    expect(state).toMatchObject({
      fees: [{ amountCents: 500, key: "fee-1", name: "Admin" }],
      installmentsText: "25",
      mode: "REDUCE_TERM",
      paymentDayText: "5",
      rateText: "1,49",
      termKind: "installments",
    });
  });

  it("SHOULD compare states ignoring the fee keys AND tell when the schedule is rebuilt", () => {
    const a = { ...valid, fees: [{ amountCents: 1, key: "x", name: "A" }] };
    const b = { ...valid, fees: [{ amountCents: 1, key: "y", name: "A" }] };

    expect(isSameState(a, b)).toBe(true);
    expect(isSameState(a, { ...a, name: "B" })).toBe(false);
    expect(rewritesSchedule(valid, valid)).toBe(false);
    expect(rewritesSchedule({ ...valid, principalCents: 1 }, valid)).toBe(true);
    expect(rewritesSchedule({ ...valid, startMonth: "2027-02" }, valid)).toBe(
      true,
    );
    expect(rewritesSchedule({ ...valid, rateText: "9" }, valid)).toBe(false);
  });

  it("SHOULD make a new key for every fee", () => {
    expect(newFeeKey()).not.toBe(newFeeKey());
  });
});
