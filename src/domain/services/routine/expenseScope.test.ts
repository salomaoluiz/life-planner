import { RoutineExpenseGroupType } from "@domain/entities/routine/RoutineExpenseEntities";

import { needsScope, scopeOptions } from "./expenseScope";

it.each([
  [RoutineExpenseGroupType.INSTALLMENT_PLAN, true],
  [RoutineExpenseGroupType.RECURRENCE, true],
  [RoutineExpenseGroupType.SINGLE, false],
  [RoutineExpenseGroupType.SPLIT, false],
])("SHOULD answer needsScope for %s as %s", (groupType, expected) => {
  expect(needsScope({ groupType })).toBe(expected);
});

it("SHOULD offer the three scopes in the 030/034 order for a plan or a series only", () => {
  const expected = ["ONLY_THIS", "THIS_AND_NEXT", "ALL"];

  expect(scopeOptions("INSTALLMENT_PLAN")).toEqual(expected);
  expect(scopeOptions("RECURRENCE")).toEqual(expected);
  expect(scopeOptions("SINGLE")).toEqual([]);
  expect(scopeOptions("SPLIT")).toEqual([]);
});
