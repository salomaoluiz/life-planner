import {
  RoutineExpenseCategory,
  RoutineExpenseItem,
} from "@domain/entities/routine/RoutineExpenseEntities";

import {
  groupBadge,
  installmentLabel,
  percentOfMax,
  rowMeta,
} from "./expenseText";

const categories: Record<string, RoutineExpenseCategory> = {
  "c-1": {
    color: "#000000",
    icon: "paw",
    name: "Vet",
    path: ["Pet health", "Vet"],
  },
};
const labels = {
  approx: "approx.",
  personal: (payer: string) => `${payer} · personal`,
};

function item(overrides: Partial<RoutineExpenseItem> = {}): RoutineExpenseItem {
  return {
    approx: false,
    canOpen: true,
    canRemove: true,
    currency: "BRL",
    date: "2026-12-03",
    description: "Vet",
    groupId: "g-1",
    groupType: "SINGLE",
    id: "r-1",
    kind: "EXPENSE",
    personal: false,
    planned: false,
    value: 100,
    ...overrides,
  };
}

it("SHOULD format an installment with the word of the language", () => {
  expect(installmentLabel({ count: 3, number: 2 }, "of")).toBe("2 of 3");
});

it("SHOULD build the badge of a plan row AND a series row, none otherwise", () => {
  expect(
    groupBadge(
      item({
        groupType: "INSTALLMENT_PLAN",
        installment: { count: 3, number: 2 },
      }),
    ),
  ).toEqual({ count: 3, kind: "INSTALLMENT", number: 2 });
  expect(
    groupBadge(item({ groupType: "RECURRENCE", occurrence: { number: 4 } })),
  ).toEqual({ kind: "SERIES", number: 4 });
  expect(groupBadge(item())).toBeUndefined();
  expect(groupBadge(item({ groupType: "RECURRENCE" }))).toBeUndefined();
});

it("SHOULD scale the bars so the largest is 100", () => {
  expect(percentOfMax([4318, 3150, 2936, 2159])).toEqual([100, 73, 68, 50]);
  expect(percentOfMax([0, 0])).toEqual([0, 0]);
  expect(percentOfMax([])).toEqual([]);
});

describe("rowMeta", () => {
  it("SHOULD join the category path AND the source", () => {
    expect(
      rowMeta(
        item({ categoryId: "c-1", sourceName: "Bank account" }),
        categories,
        labels,
      ),
    ).toBe("Pet health › Vet · Bank account");
  });

  it("SHOULD name the payer of a personal row instead of a source AND add approx.", () => {
    expect(
      rowMeta(
        item({
          approx: true,
          payer: { id: "u-2", name: "Ana" },
          personal: true,
        }),
        categories,
        labels,
      ),
    ).toBe("Ana · personal · approx.");
  });

  it("SHOULD leave out a category the requester cannot read", () => {
    expect(
      rowMeta(
        item({ categoryId: "c-9", sourceName: "Card" }),
        categories,
        labels,
      ),
    ).toBe("Card");
    expect(rowMeta(item(), categories, labels)).toBe("");
  });
});
