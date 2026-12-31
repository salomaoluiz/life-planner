import { expenseRows } from "./expenseRows";
import { categoriesFixture, itemFixture } from "./expenses.fixture";

function rows(
  items = [itemFixture()],
  tasks: Record<string, string> = { "t-1": "Yearly vaccine" },
) {
  return expenseRows(items, categoriesFixture, tasks, "en-US", t as never);
}

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

it("SHOULD build the row of a single expense with the meta, the task AND the amount", () => {
  expect(rows()[0]).toEqual(
    expect.objectContaining({
      amount: "R$280.00",
      canOpen: true,
      canRemove: true,
      compactMeta: "03 dec · Yearly vaccine",
      date: "03 dec",
      description: "Vet clinic",
      id: "row-1",
      meta: "Pet health › Vet · Bank account",
      needsScope: false,
      planned: false,
      task: "Yearly vaccine",
    }),
  );
});

it("SHOULD call a row with no task Routine only AND name a series or an installment", () => {
  const [series, plan, split] = rows([
    itemFixture({
      groupType: "RECURRENCE",
      id: "a",
      occurrence: { number: 4 },
      taskId: undefined,
    }),
    itemFixture({
      groupType: "INSTALLMENT_PLAN",
      id: "b",
      installment: { count: 3, number: 2 },
    }),
    itemFixture({ groupType: "SPLIT", id: "c" }),
  ]);

  expect(series.task).toBe("routines.expenses.noTask");
  expect(series.meta).toContain('routines.expenses.row.series {"number":4}');
  expect(series.compactMeta).toBe(
    '03 dec · routines.expenses.row.series {"number":4}',
  );
  expect(series.needsScope).toBe(true);
  expect(plan.meta).toContain(
    'routines.expenses.row.installment {"count":3,"number":2}',
  );
  expect(plan.needsScope).toBe(true);
  expect(split.meta).toContain("routines.expenses.row.split");
  expect(split.needsScope).toBe(false);
});

it("SHOULD show a planned row, an income AND a converted foreign row", () => {
  const [planned, income, foreign] = rows([
    itemFixture({ id: "a", planned: true }),
    itemFixture({ id: "b", kind: "INCOME" }),
    itemFixture({
      approx: true,
      currency: "USD",
      id: "c",
      value: 1200,
      valueBrl: 6612,
    }),
  ]);

  expect(planned.planned).toBe(true);
  expect(planned.compactMeta).toContain("routines.expenses.planned");
  expect(income.amount).toBe("+ R$280.00");
  expect(foreign.amount).toBe("R$66.12");
  expect(foreign.meta).toBe(
    "Pet health › Vet · Bank account · routines.expenses.approx · $12.00",
  );
});

it("SHOULD show the payer of another member's personal row AND keep it from opening or removing", () => {
  const [row] = rows([
    itemFixture({
      canOpen: false,
      canRemove: false,
      payer: { id: "u-2", name: "Bruno" },
      personal: true,
      sourceName: undefined,
    }),
  ]);

  expect(row.meta).toBe(
    'Pet health › Vet · routines.expenses.row.personal {"payer":"Bruno"}',
  );
  expect(row.canOpen).toBe(false);
  expect(row.canRemove).toBe(false);
});

it("SHOW a foreign row without a rate in its own currency", () => {
  const [row] = rows([
    itemFixture({ currency: "USD", value: 1200, valueBrl: undefined }),
  ]);

  expect(row.amount).toBe("$12.00");
});
