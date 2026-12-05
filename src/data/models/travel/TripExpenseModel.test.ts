import TripExpenseModel from "./TripExpenseModel";

const expense = {
  canOpen: true,
  canRemove: true,
  categoryId: "c1",
  currency: "BRL",
  date: "2027-03-10",
  description: "Flights",
  estimated: false,
  groupId: "p1",
  groupType: "INSTALLMENT_PLAN",
  id: "r1",
  installment: { count: 10, number: 3 },
  kind: "EXPENSE",
  occurrence: { number: 2 },
  original: undefined,
  payer: { id: "u2", name: "Ana" },
  personal: true,
  sourceName: "Visa",
  value: 138000,
};

describe("TripExpenseModel", () => {
  it("SHOULD map an expense with its optional parts", () => {
    expect(
      TripExpenseModel.toExpense({
        ...expense,
        outsideTotal: true,
        projected: true,
      }),
    ).toEqual({
      ...expense,
      outsideTotal: true,
      projected: true,
    });
  });

  it("SHOULD default the flags of an expense that omits them", () => {
    const plain = TripExpenseModel.toExpense({
      canOpen: false,
      canRemove: false,
      categoryId: "c1",
      currency: "EUR",
      date: "2027-03-10",
      description: "Taxi",
      groupId: "r2",
      groupType: "SINGLE",
      id: "r2",
      kind: "EXPENSE",
      value: 900,
    });

    expect(plain).toMatchObject({
      estimated: false,
      outsideTotal: false,
      personal: false,
      projected: false,
    });
    expect(plain.installment).toBeUndefined();
    expect(plain.payer).toBeUndefined();
    expect(plain.sourceName).toBeUndefined();
  });

  it("SHOULD map a page with its totals, categories and cursor", () => {
    const page = TripExpenseModel.toExpensesPage({
      count: 9,
      items: [expense],
      lookups: {
        categories: [
          { color: "#112233", icon: "cart", id: "c1", name: "Food" },
        ],
      },
      nextCursor: "c",
      totals: [{ currency: "BRL", planned: 1200, spent: 1842000 }],
    });

    expect(page).toMatchObject({
      categories: [{ color: "#112233", icon: "cart", id: "c1", name: "Food" }],
      count: 9,
      nextCursor: "c",
      totals: [{ currency: "BRL", planned: 1200, spent: 1842000 }],
    });
    expect(page.items).toHaveLength(1);
    expect(TripExpenseModel.toExpensesPage({}).items).toEqual([]);
    expect(TripExpenseModel.toExpensesPage({}).nextCursor).toBeNull();
  });

  it("SHOULD map the estimated flag, the original amount and the approximate totals (spec 145)", () => {
    const page = TripExpenseModel.toExpensesPage({
      approx: {
        approxBrl: 2314090,
        approxMissing: 2,
        estimatedBrl: 76015,
        estimatedCount: 3,
      },
      items: [
        {
          ...expense,
          estimated: true,
          original: { amount: 3850, currency: "EUR", fxRate: "6.123400" },
        },
      ],
    });

    expect(page.approx).toEqual({
      approxBrl: 2314090,
      approxMissing: 2,
      estimatedBrl: 76015,
      estimatedCount: 3,
    });
    expect(page.items[0]).toMatchObject({
      estimated: true,
      original: { amount: 3850, currency: "EUR", fxRate: "6.123400" },
    });
    expect(TripExpenseModel.toExpensesPage({}).approx).toEqual({
      approxBrl: 0,
      approxMissing: 0,
      estimatedBrl: 0,
      estimatedCount: 0,
    });
  });

  it("SHOULD map the rate of a day (spec 145)", () => {
    expect(
      TripExpenseModel.toFxRate({
        currency: "EUR",
        date: "2027-04-14",
        quotedAt: "2027-04-14T15:00:00.000Z",
        rate: "6.123400",
        source: "AWESOMEAPI",
      }),
    ).toEqual({
      currency: "EUR",
      date: "2027-04-14",
      quotedAt: "2027-04-14T15:00:00.000Z",
      rate: "6.123400",
      source: "AWESOMEAPI",
    });
  });

  it("SHOULD map the candidates AND their cursor", () => {
    const page = TripExpenseModel.toCandidatesPage({
      items: [
        {
          currency: "BRL",
          date: "2027-02-01",
          description: "Flights",
          frequency: { interval: 1, unit: "MONTH" },
          groupId: "p1",
          groupType: "INSTALLMENT_PLAN",
          installmentCount: 10,
          projected: true,
          sourceName: "Visa",
          value: 138000,
        },
        {
          currency: "BRL",
          date: "2027-02-02",
          description: "Taxi",
          groupId: "g2",
          groupType: "SINGLE",
          value: 900,
        },
      ],
      nextCursor: "x",
    });

    expect(page.nextCursor).toBe("x");
    expect(page.items[0]).toMatchObject({
      frequency: { interval: 1, unit: "MONTH" },
      installmentCount: 10,
      projected: true,
    });
    expect(page.items[1]).toMatchObject({ projected: false });
    expect(page.items[1].installmentCount).toBeUndefined();
    expect(TripExpenseModel.toCandidatesPage({}).items).toEqual([]);
  });
});
