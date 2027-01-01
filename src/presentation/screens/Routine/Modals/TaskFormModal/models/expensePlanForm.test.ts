import { RoutineTask } from "@domain/entities/routine/RoutineEntities";

import {
  defaultExpensePlanForm,
  expensePlanEligible,
  expensePlanInvalid,
  initialExpensePlanForm,
  toExpensePlanInput,
} from "./expensePlanForm";

const plan = {
  accountId: "acc-1",
  categoryId: "cat-1",
  creditCardId: null,
  currency: "BRL",
  description: "Pest control",
  endedReason: null,
  nextDate: "2027-09-12",
  notes: null,
  recurrenceId: "rec-1",
  status: "ACTIVE" as const,
  tagIds: [],
  value: 35000,
};

function task(expensePlan: RoutineTask["expensePlan"]): RoutineTask {
  return { expensePlan, name: "Pest control" } as RoutineTask;
}

describe("expensePlanEligible", () => {
  it.each([
    [{ interval: 1, kind: "INTERVAL", unit: "DAY" }, true],
    [{ interval: 6, kind: "INTERVAL", unit: "MONTH" }, true],
    [{ interval: 1, kind: "INTERVAL", unit: "YEAR" }, true],
    [{ interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [] }, true],
    [{ interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [3] }, true],
    [{ interval: 1, kind: "INTERVAL", unit: "WEEK", weekdays: [1, 3] }, false],
    [{ kind: "ONCE" }, false],
    [{ kind: "TIMES_PER_WEEK", timesPerWeek: 2 }, false],
  ] as const)("SHOULD decide %j as %p", (frequency, expected) => {
    expect(expensePlanEligible(frequency as never)).toBe(expected);
  });
});

describe("initialExpensePlanForm", () => {
  it("SHOULD start off AND untouched for a task without a plan", () => {
    expect(initialExpensePlanForm(task(null))).toEqual(
      defaultExpensePlanForm(),
    );
  });

  it("SHOULD switch on with the stored values for an ACTIVE plan", () => {
    expect(initialExpensePlanForm(task(plan))).toMatchObject({
      categoryId: "cat-1",
      description: "",
      ended: null,
      hadActive: true,
      on: true,
      sourceId: "acc-1",
      sourceKind: "ACCOUNT",
      touched: false,
      valueCents: 35000,
    });
  });

  it("SHOULD read a card source AND keep a description that differs from the task name", () => {
    expect(
      initialExpensePlanForm(
        task({
          ...plan,
          accountId: null,
          creditCardId: "card-1",
          description: "Yearly pest control",
        }),
      ),
    ).toMatchObject({
      description: "Yearly pest control",
      sourceId: "card-1",
      sourceKind: "CARD",
    });
  });

  it("SHOULD keep an ENDED plan as history with the switch off", () => {
    const ended = {
      ...plan,
      endedReason: "SOURCE_ARCHIVED" as const,
      status: "ENDED" as const,
    };

    expect(initialExpensePlanForm(task(ended))).toMatchObject({
      ended,
      hadActive: false,
      on: false,
    });
  });
});

describe("toExpensePlanInput", () => {
  const on = {
    ...defaultExpensePlanForm(),
    categoryId: "cat-1",
    on: true,
    sourceId: "acc-1",
    touched: true,
    valueCents: 35000,
  };

  it("SHOULD send nothing WHEN the card was not touched", () => {
    expect(
      toExpensePlanInput({ ...on, touched: false }, "Pest control"),
    ).toBeUndefined();
  });

  it("SHOULD send the value in minor units with an account AND the task name as description", () => {
    expect(toExpensePlanInput(on, " Pest control ")).toEqual({
      accountId: "acc-1",
      categoryId: "cat-1",
      description: "Pest control",
      notes: null,
      tagIds: [],
      value: 35000,
    });
  });

  it("SHOULD send a card source instead of an account", () => {
    expect(
      toExpensePlanInput(
        { ...on, description: "Vet", sourceKind: "CARD" },
        "Pest control",
      ),
    ).toMatchObject({ creditCardId: "acc-1", description: "Vet" });
  });

  it("SHOULD send null WHEN the switch of an active plan goes off", () => {
    expect(
      toExpensePlanInput({ ...on, hadActive: true, on: false }, "x"),
    ).toBeNull();
  });

  it("SHOULD send nothing WHEN a new card is switched on and off again", () => {
    expect(toExpensePlanInput({ ...on, on: false }, "x")).toBeUndefined();
  });
});

describe("expensePlanInvalid", () => {
  it("SHOULD be valid while it is off", () => {
    expect(expensePlanInvalid(defaultExpensePlanForm())).toBe(false);
  });

  it.each([[{ valueCents: 0 }], [{ categoryId: "" }], [{ sourceId: "" }]])(
    "SHOULD be invalid WHEN on with %j",
    (missing) => {
      expect(
        expensePlanInvalid({
          ...defaultExpensePlanForm(),
          categoryId: "cat-1",
          on: true,
          sourceId: "acc-1",
          valueCents: 100,
          ...missing,
        }),
      ).toBe(true);
    },
  );
});
