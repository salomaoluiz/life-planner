import FinanceMonthModel from "./FinanceMonthModel";

const payload = {
  dailyBalances: { accounts: [], days: [], month: "2026-12" },
  inbox: [
    {
      accountId: "a1",
      amount: 2340,
      createdAt: "2026-12-16T12:00:00.000Z",
      creditCardId: null,
      currency: "BRL",
      date: "2026-12-20",
      description: "Padaria",
      id: "item-1",
      kind: "EXPENSE",
      owner: "USER",
      ownerId: "user-1",
      source: "API",
      sourceText: "Cartão Azul",
      tokenName: "iPhone",
    },
  ],
  invoices: [],
  lookups: {},
  projections: [],
  rows: { items: [], nextCursor: null },
  summary: {
    currency: "BRL",
    expense: 1000,
    inboxCount: 2,
    inboxExpense: 4000,
    inboxIncome: 500,
    income: 5000,
    projectedExpense: 0,
    projectedIncome: 0,
    toPay: 4700,
    toReceive: 500,
  },
};

describe("FinanceMonthModel (spec 166 FR 15)", () => {
  it("SHOULD read the open items of the month AND the summary share", () => {
    const model = FinanceMonthModel.fromJSON(payload);

    expect(model.inbox).toHaveLength(1);
    expect(model.inbox[0]).toMatchObject({
      accountId: "a1",
      amount: 2340,
      description: "Padaria",
      tokenName: "iPhone",
    });
    expect(model.summary).toMatchObject({
      inboxCount: 2,
      inboxExpense: 4000,
      inboxIncome: 500,
    });
  });

  it("SHOULD default to no item WHEN the month has none", () => {
    expect(
      FinanceMonthModel.fromJSON({ ...payload, inbox: undefined }).inbox,
    ).toEqual([]);
    expect(FinanceMonthModel.empty("2026-12").inbox).toEqual([]);
  });
});
