import {
  RoutineExpenseCandidate,
  RoutineExpenseGroupType,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { NO_TASK } from "@screens/Routine/models/expenseTasks";

import {
  candidateRows,
  canGoBack,
  DEFAULT_DAYS,
  extendDays,
  linkBody,
  MAX_DAYS,
  periodOf,
  refusedLines,
} from "./linkExpensesModel";

const labels = {
  installments: (count: number) => `Installments ${count}x`,
  linkedTo: (routine: string) => `linked to ${routine}`,
  personal: (payer: string) => `${payer} · personal`,
  projected: "planned",
  series: "Series",
  split: "Split",
};

function candidate(
  overrides: Partial<RoutineExpenseCandidate> = {},
): RoutineExpenseCandidate {
  return {
    categoryId: "cat-1",
    currency: "BRL",
    date: "2026-12-22",
    description: "Pet shop",
    groupId: "g-1",
    groupType: RoutineExpenseGroupType.SINGLE,
    kind: "EXPENSE",
    projected: false,
    sourceName: "Visa card",
    value: 4890,
    ...overrides,
  };
}

const categories = {
  "cat-1": { color: "#000", icon: "paw", name: "Food", path: ["Pet", "Food"] },
};

it("SHOULD build the 90 day period AND grow it 90 days at a time up to 2 years", () => {
  expect(periodOf("2026-12-28", DEFAULT_DAYS)).toEqual({
    days: 90,
    from: "2026-09-29",
    to: "2026-12-28",
  });
  expect(extendDays(90)).toBe(180);
  expect(extendDays(720)).toBe(MAX_DAYS);
  expect(canGoBack(630)).toBe(true);
  expect(canGoBack(MAX_DAYS)).toBe(false);
});

it("SHOULD build the row with the meta, the amount, the selection AND the other routine", () => {
  const rows = candidateRows(
    [
      candidate({ payer: { id: "u", name: "Bruno" }, sourceName: undefined }),
      candidate({
        currentRoutine: { id: "r", name: "Walks" },
        groupId: "g-2",
        value: 1000,
      }),
    ],
    { "SINGLE:g-2": candidate({ groupId: "g-2" }) },
    categories,
    labels,
    "en-US",
  );

  expect(rows[0]).toEqual({
    amount: "R$48.90",
    description: "Pet shop",
    groupId: "g-1",
    key: "SINGLE:g-1",
    linkedLabel: undefined,
    meta: "22 dec · Pet › Food · Bruno · personal",
    selected: false,
  });
  expect(rows[1].selected).toBe(true);
  expect(rows[1].linkedLabel).toBe("linked to Walks");
});

it("SHOULD name the group kind AND leave out a category the requester cannot read", () => {
  const rows = candidateRows(
    [
      candidate({
        categoryId: "missing",
        groupType: RoutineExpenseGroupType.INSTALLMENT_PLAN,
        installmentCount: 3,
        projected: true,
      }),
      candidate({
        groupId: "g-2",
        groupType: RoutineExpenseGroupType.RECURRENCE,
      }),
      candidate({ groupId: "g-3", groupType: RoutineExpenseGroupType.SPLIT }),
    ],
    {},
    categories,
    labels,
    "en-US",
  );

  expect(rows[0].meta).toBe("22 dec · Visa card · Installments 3x · planned");
  expect(rows[1].meta).toContain("Series");
  expect(rows[2].meta).toContain("Split");
});

it("SHOULD sign an income amount AND use the currency of a foreign row", () => {
  const rows = candidateRows(
    [
      candidate({ kind: "INCOME" }),
      candidate({ currency: "USD", groupId: "g-2", value: 1200 }),
    ],
    {},
    categories,
    labels,
    "en-US",
  );

  expect(rows[0].amount).toBe("+ R$48.90");
  expect(rows[1].amount).toBe("$12.00");
});

it("SHOULD send one item per group AND the task only when one is chosen", () => {
  const selected = {
    "SINGLE:g-1": candidate(),
    "SPLIT:g-2": candidate({
      groupId: "g-2",
      groupType: RoutineExpenseGroupType.SPLIT,
    }),
  };

  expect(linkBody(selected, NO_TASK)).toEqual({
    items: [
      { groupId: "g-1", groupType: "SINGLE" },
      { groupId: "g-2", groupType: "SPLIT" },
    ],
  });
  expect(linkBody(selected, "task-1").taskId).toBe("task-1");
});

it("SHOULD pair a refused group with the description of the picked one", () => {
  expect(
    refusedLines(
      [
        { groupId: "g-1", reason: "TRANSFER" },
        { groupId: "x", reason: "SYSTEM_ROW" },
      ],
      {
        "SINGLE:g-1": candidate(),
      },
    ),
  ).toEqual([
    { description: "Pet shop", key: "g-1", reason: "TRANSFER" },
    { description: "", key: "x", reason: "SYSTEM_ROW" },
  ]);
});
