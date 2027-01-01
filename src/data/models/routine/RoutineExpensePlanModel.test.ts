import RoutineExpensePlanModel from "./RoutineExpensePlanModel";

const plan = {
  accountId: "acc-1",
  categoryId: "cat-1",
  creditCardId: null,
  currency: "BRL",
  description: "Pest control",
  endedReason: "SOURCE_ARCHIVED",
  nextDate: "2027-09-12",
  notes: null,
  recurrenceId: "rec-1",
  status: "ENDED",
  tagIds: ["tag-1"],
  value: 35000,
};

describe("toPlan (expense plan)", () => {
  it("SHOULD read the plan of the API contract", () => {
    expect(RoutineExpensePlanModel.toPlan(plan)).toEqual(plan);
  });

  it("SHOULD read an ended reason that is unknown as none", () => {
    expect(
      RoutineExpensePlanModel.toPlan({ ...plan, endedReason: "NEW_ONE" })
        ?.endedReason,
    ).toBeNull();
  });

  it("SHOULD read an absent ended reason (ACTIVE plan) as none", () => {
    expect(
      RoutineExpensePlanModel.toPlan({
        ...plan,
        endedReason: undefined,
        status: "ACTIVE",
      }),
    ).toMatchObject({ endedReason: null, status: "ACTIVE" });
  });

  it.each([null, undefined, {}, { value: 100 }, { recurrenceId: "r" }])(
    "SHOULD read %p as no plan",
    (value) => {
      expect(RoutineExpensePlanModel.toPlan(value)).toBeNull();
    },
  );
});

describe("toSummary (chip of the reads)", () => {
  it("SHOULD read value, currency and status", () => {
    expect(
      RoutineExpensePlanModel.toSummary({
        currency: "BRL",
        status: "ACTIVE",
        value: 35000,
      }),
    ).toEqual({ currency: "BRL", status: "ACTIVE", value: 35000 });
  });

  it.each([null, undefined, {}])("SHOULD read %p as no chip", (value) => {
    expect(RoutineExpensePlanModel.toSummary(value)).toBeNull();
  });
});

describe("toMarkExpense", () => {
  it("SHOULD read the expense a DONE mark created", () => {
    expect(
      RoutineExpensePlanModel.toMarkExpense({
        currency: "BRL",
        date: "2027-03-12",
        rowId: "row-1",
        value: 35000,
      }),
    ).toEqual({
      currency: "BRL",
      date: "2027-03-12",
      rowId: "row-1",
      value: 35000,
    });
  });

  it.each([null, undefined, {}, { rowId: "r" }])(
    "SHOULD read %p as no expense",
    (value) => {
      expect(RoutineExpensePlanModel.toMarkExpense(value)).toBeUndefined();
    },
  );
});
