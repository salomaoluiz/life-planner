import RoutineExpenseModel from "./RoutineExpenseModel";

const page = {
  items: [
    {
      canOpen: true,
      canRemove: true,
      categoryId: "c-1",
      currency: "BRL",
      date: "2026-12-03",
      description: "Vet",
      groupId: "g-1",
      groupType: "INSTALLMENT_PLAN",
      id: "r-1",
      installment: { count: 3, number: 2 },
      kind: "EXPENSE",
      paid: true,
      sourceName: "Bank account",
      taskId: "t-1",
      value: 12000,
      valueBrl: 12000,
    },
    {
      approx: true,
      canOpen: false,
      canRemove: false,
      currency: "USD",
      date: "2026-12-10",
      description: "Toy",
      groupId: "g-2",
      groupType: "RECURRENCE",
      id: "r-2",
      kind: "INCOME",
      occurrence: { number: 4 },
      payer: { id: "u-2", name: "Ana" },
      personal: true,
      planned: true,
      value: 500,
    },
  ],
  lookups: {
    categories: [
      {
        color: "#112233",
        icon: "paw",
        id: "c-1",
        name: "Vet",
        path: ["Pet health", "Vet"],
      },
    ],
    tasks: [{ id: "t-1", name: "Yearly vaccine" }],
  },
  nextCursor: "2026-12-10|r-2",
  summary: {
    last12: {
      approx: true,
      average: 35987,
      byMonth: [{ month: "2026-12", total: 12000 }],
      byTask: [
        { taskId: "t-1", total: 9000 },
        { taskId: null, total: 3000 },
      ],
      missingRate: 1,
      total: 431840,
    },
    month: {
      count: 4,
      month: "2026-12",
      planned: 8990,
      plannedCount: 1,
      total: 24000,
    },
    stock: { approx: false, last12: 41820, month: 6240, noValueCount: 1 },
  },
};

describe("toPage", () => {
  it("SHOULD read the items, the lookups AND the summary of the first page", () => {
    const result = RoutineExpenseModel.toPage(page);

    expect(result.nextCursor).toBe("2026-12-10|r-2");
    expect(result.tasks).toEqual({ "t-1": "Yearly vaccine" });
    expect(result.categories["c-1"]).toEqual({
      color: "#112233",
      icon: "paw",
      name: "Vet",
      path: ["Pet health", "Vet"],
    });
    expect(result.items[0]).toEqual({
      approx: false,
      canOpen: true,
      canRemove: true,
      categoryId: "c-1",
      currency: "BRL",
      date: "2026-12-03",
      description: "Vet",
      groupId: "g-1",
      groupType: "INSTALLMENT_PLAN",
      id: "r-1",
      installment: { count: 3, number: 2 },
      kind: "EXPENSE",
      paid: true,
      personal: false,
      planned: false,
      sourceName: "Bank account",
      taskId: "t-1",
      value: 12000,
      valueBrl: 12000,
    });
    expect(result.items[1]).toMatchObject({
      approx: true,
      canOpen: false,
      kind: "INCOME",
      occurrence: { number: 4 },
      payer: { id: "u-2", name: "Ana" },
      personal: true,
      planned: true,
    });
    expect(result.items[1]).not.toHaveProperty("valueBrl");
    expect(result.summary).toEqual({
      last12: {
        approx: true,
        average: 35987,
        byMonth: [{ month: "2026-12", total: 12000 }],
        byTask: [
          { taskId: "t-1", total: 9000 },
          { taskId: null, total: 3000 },
        ],
        missingRate: 1,
        total: 431840,
      },
      month: {
        approx: false,
        count: 4,
        missingRate: 0,
        month: "2026-12",
        planned: 8990,
        plannedCount: 1,
        total: 24000,
      },
      stock: {
        approx: false,
        last12: 41820,
        missingRate: 0,
        month: 6240,
        noValueCount: 1,
      },
    });
  });

  it("SHOULD have no summary on a later page AND tolerate an empty body", () => {
    expect(
      RoutineExpenseModel.toPage({ items: [], lookups: {}, nextCursor: null }),
    ).toEqual({
      categories: {},
      items: [],
      nextCursor: null,
      tasks: {},
    });
    expect(RoutineExpenseModel.toPage({})).toEqual({
      categories: {},
      items: [],
      nextCursor: null,
      tasks: {},
    });
  });

  it("SHOULD read an unknown group type as a single row AND an unknown kind as an expense", () => {
    const [item] = RoutineExpenseModel.toPage({
      items: [{ groupId: "g", groupType: "WEIRD", id: "r", kind: "X" }],
    }).items;

    expect(item.groupType).toBe("SINGLE");
    expect(item.kind).toBe("EXPENSE");
    expect(item.canOpen).toBe(false);
  });
});

describe("toCandidatesPage", () => {
  it("SHOULD read suggestions, items AND the category lookup", () => {
    const candidate = {
      categoryId: "c-1",
      currency: "BRL",
      currentRoutine: { id: "r-9", name: "Garden" },
      date: "2026-12-01",
      description: "Vet",
      frequency: { interval: 1, unit: "MONTH" },
      groupId: "g-1",
      groupType: "RECURRENCE",
      installmentCount: 3,
      kind: "EXPENSE",
      payer: { id: "u-1", name: "Me" },
      projected: true,
      sourceName: "Card",
      value: 9990,
    };
    const result = RoutineExpenseModel.toCandidatesPage({
      items: [candidate],
      lookups: page.lookups,
      nextCursor: "c",
      suggestions: [candidate],
    });

    expect(result.nextCursor).toBe("c");
    expect(result.suggestions).toHaveLength(1);
    expect(result.items[0]).toEqual({
      categoryId: "c-1",
      currency: "BRL",
      currentRoutine: { id: "r-9", name: "Garden" },
      date: "2026-12-01",
      description: "Vet",
      frequency: { interval: 1, unit: "MONTH" },
      groupId: "g-1",
      groupType: "RECURRENCE",
      installmentCount: 3,
      kind: "EXPENSE",
      payer: { id: "u-1", name: "Me" },
      projected: true,
      sourceName: "Card",
      value: 9990,
    });
    expect(result.categories["c-1"].name).toBe("Vet");
  });

  it("SHOULD default the suggestions to an empty list AND the flags to false", () => {
    const result = RoutineExpenseModel.toCandidatesPage({
      items: [{ groupId: "g", groupType: "SINGLE", kind: "EXPENSE", value: 1 }],
    });

    expect(result.suggestions).toEqual([]);
    expect(result.items[0].projected).toBe(false);
    expect(result.items[0]).not.toHaveProperty("currentRoutine");
    expect(result.nextCursor).toBeNull();
  });
});
