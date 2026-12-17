import TripClosingModel from "./TripClosingModel";

const view = {
  bookingsLeftToPay: {
    count: 1,
    first: { bookingId: "b1", currency: "BRL", leftToPay: 42000, title: "Car" },
  },
  closedAt: null,
  estimated: {
    count: 5,
    estimatedBrl: 100068,
    groups: [
      {
        closingDate: "2027-03-05",
        count: 5,
        creditCardId: "c1",
        dueDate: "2027-03-12",
        estimatedBrl: 100068,
        invoiceMonth: "2027-03",
        key: "CARD:c1:2027-03",
        kind: "CARD",
        name: "Visa",
        state: "CLOSED",
      },
      {
        accountId: "a1",
        count: 1,
        estimatedBrl: 100,
        key: "ACCOUNT:a1",
        kind: "ACCOUNT",
        name: "Checking",
      },
    ],
    others: [{ count: 1, name: "Ana", userId: "u2" }],
    othersCount: 1,
  },
  iofBp: 438,
  leftovers: [
    {
      accountId: "w1",
      amount: 8500,
      brl: 52700,
      currency: "EUR",
      name: "Euros",
    },
  ],
  pendingTotal: 5,
  readOnly: false,
  settlements: {
    pending: true,
    summary: {
      amount: 138000,
      debtorName: "Costa",
      householdOwes: false,
      moreCount: 1,
    },
  },
  status: "IN_PROGRESS",
  summary: {
    budget: { amount: 2600000, state: "WARNING", usedBp: 9562 },
    estimatesMayChange: 7,
    exchangeResult: { brl: 11200 },
    iofPaid: 31840,
    savingsGoal: { reachedBp: 10000, state: "FINISHED" },
    totalBrl: 2486000,
  },
  unpaid: {
    count: 1,
    first: { description: "Tax", transactionId: "t9", value: 9600 },
  },
};

describe("TripClosingModel (spec 163)", () => {
  it("SHOULD read every part of the view", () => {
    const result = TripClosingModel.toView(view);

    expect(result.estimated.groups[0]).toMatchObject({
      closingDate: "2027-03-05",
      kind: "CARD",
      state: "CLOSED",
    });
    expect(result.estimated.groups[1]).toMatchObject({
      kind: "ACCOUNT",
      state: undefined,
    });
    expect(result).toMatchObject({
      bookingsLeftToPay: { count: 1, first: { title: "Car" } },
      iofBp: 438,
      leftovers: [{ brl: 52700 }],
      pendingTotal: 5,
      settlements: { pending: true, summary: { debtorName: "Costa" } },
      summary: {
        iofPaid: 31840,
        savingsGoal: { reachedBp: 10000 },
        totalBrl: 2486000,
      },
      unpaid: { first: { transactionId: "t9" } },
    });
  });

  it("SHOULD keep the parts the server could not read as null AND default the rest", () => {
    const result = TripClosingModel.toView({
      bookingsLeftToPay: null,
      settlements: null,
      summary: {
        budget: null,
        exchangeResult: null,
        savingsGoal: null,
        totalBrl: null,
      },
    });

    expect(result).toMatchObject({
      bookingsLeftToPay: null,
      iofBp: 350,
      pendingTotal: 0,
      settlements: null,
      summary: { budget: null, iofPaid: 0, totalBrl: null },
      unpaid: { count: 0, first: null },
    });
    expect(
      TripClosingModel.toView({
        bookingsLeftToPay: { count: 0, first: null },
        settlements: { pending: false, summary: null },
      }),
    ).toMatchObject({
      bookingsLeftToPay: { first: null },
      settlements: { summary: null },
    });
  });

  it("SHOULD read a group with its rows AND the confirmed amounts", () => {
    expect(
      TripClosingModel.toGroupRows({
        averageRate: "6.200000",
        group: view.estimated.groups[0],
        rows: [
          {
            date: "2027-03-01",
            description: "Dinner",
            fxRate: "6.200000",
            id: "r1",
            invoicePaid: true,
            originalAmount: 8640,
            originalCurrency: "EUR",
            value: 53568,
          },
          { date: "2027-03-02", id: "r2", value: 100 },
        ],
      }),
    ).toMatchObject({
      averageRate: "6.200000",
      iofBp: 350,
      rows: [
        { invoicePaid: true, originalAmount: 8640 },
        { originalAmount: null },
      ],
    });
    expect(
      TripClosingModel.toConfirmed({
        items: [
          { id: "r1", iofAmount: 35, value: 1035 },
          { id: "r2", value: 5 },
        ],
      }),
    ).toEqual([
      { id: "r1", iofAmount: 35, value: 1035 },
      { id: "r2", iofAmount: null, value: 5 },
    ]);
    expect(TripClosingModel.toConfirmed({})).toEqual([]);
  });
});
