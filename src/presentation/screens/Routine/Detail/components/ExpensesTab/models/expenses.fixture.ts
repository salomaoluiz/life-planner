import {
  RoutineExpenseItem,
  RoutineExpenseSummary,
} from "@domain/entities/routine/RoutineExpenseEntities";

export function itemFixture(
  overrides: Partial<RoutineExpenseItem> = {},
): RoutineExpenseItem {
  return {
    approx: false,
    canOpen: true,
    canRemove: true,
    categoryId: "cat-1",
    currency: "BRL",
    date: "2026-12-03",
    description: "Vet clinic",
    groupId: "g-1",
    groupType: "SINGLE",
    id: "row-1",
    kind: "EXPENSE",
    personal: false,
    planned: false,
    sourceName: "Bank account",
    taskId: "t-1",
    value: 28000,
    valueBrl: 28000,
    ...overrides,
  };
}

export function summaryFixture(
  overrides: Partial<RoutineExpenseSummary> = {},
): RoutineExpenseSummary {
  return {
    last12: {
      approx: false,
      average: 35987,
      byMonth: [
        { month: "2026-11", total: 8000 },
        { month: "2026-12", total: 10000 },
      ],
      byTask: [
        { taskId: "t-2", total: 5000 },
        { taskId: "t-1", total: 10000 },
        { taskId: null, total: 7300 },
      ],
      missingRate: 0,
      total: 431840,
    },
    month: {
      approx: false,
      count: 5,
      missingRate: 0,
      month: "2026-12",
      planned: 8990,
      plannedCount: 1,
      total: 60432,
    },
    stock: {
      approx: false,
      last12: 0,
      missingRate: 0,
      month: 6240,
      noValueCount: 1,
    },
    ...overrides,
  };
}

export const categoriesFixture = {
  "cat-1": {
    color: "#000000",
    icon: "paw",
    name: "Vet",
    path: ["Pet health", "Vet"],
  },
};
