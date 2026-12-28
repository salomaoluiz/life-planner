import {
  RoutineExpenseCandidate,
  RoutineExpenseGroupType,
} from "@domain/entities/routine/RoutineExpenseEntities";

import { candidateKey, selectionTotal, toggle } from "./expenseSelection";

function candidate(
  overrides: Partial<RoutineExpenseCandidate> = {},
): RoutineExpenseCandidate {
  return {
    currency: "BRL",
    date: "2026-12-03",
    description: "Vet",
    groupId: "g-1",
    groupType: RoutineExpenseGroupType.SINGLE,
    kind: "EXPENSE",
    projected: false,
    value: 10000,
    ...overrides,
  };
}

it("SHOULD add expenses, subtract an income AND not sum a foreign row", () => {
  expect(
    selectionTotal([
      candidate({ value: 10000 }),
      candidate({ groupId: "g-2", kind: "INCOME", value: 2500 }),
      candidate({ currency: "USD", groupId: "g-3", value: 999 }),
    ]),
  ).toEqual({ cents: 7500, count: 3, foreignCount: 1 });
});

it("SHOULD total an empty selection as zero", () => {
  expect(selectionTotal([])).toEqual({ cents: 0, count: 0, foreignCount: 0 });
});

it("SHOULD toggle a key in AND out without mutating", () => {
  const selected = ["a"];

  expect(toggle(selected, "b")).toEqual(["a", "b"]);
  expect(toggle(selected, "a")).toEqual([]);
  expect(selected).toEqual(["a"]);
});

it("SHOULD key a candidate by group type AND id", () => {
  expect(candidateKey(candidate({ groupType: "SPLIT" }))).toBe("SPLIT:g-1");
});
