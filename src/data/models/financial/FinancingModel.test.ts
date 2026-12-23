import FinancingModel from "./FinancingModel";

const summary = {
  accountId: "account-1",
  amortizedTotal: 160000,
  balance: 3840000,
  categoryId: "category-1",
  color: "#336699",
  current: {
    amortization: 160000,
    fees: 0,
    inboxItemId: "item-1",
    installment: 219600,
    interest: 59600,
    month: "2027-01",
    state: "OPEN",
  },
  equivalentRate: 19.4205,
  feesTotal: 0,
  icon: "car",
  id: "financing-1",
  interestPaid: 59600,
  lastMonth: "2029-01",
  mode: "REDUCE_TERM",
  monthlyRate: 1.49,
  name: "Car",
  owner: "USER",
  ownerId: "user-1",
  paidOffMonth: null,
  paymentDay: 5,
  percentPaidBp: 400,
  principal: 4000000,
  rateUnit: "MONTH",
  rateValue: 1.49,
  remainingInstallments: 25,
  status: "ACTIVE",
};
const row = {
  amortization: 160000,
  balanceAfter: 3840000,
  fees: 0,
  installment: 219600,
  interest: 59600,
  month: "2027-01",
  number: 1,
};

it("SHOULD map a list with its totals AND a summary without a current month", () => {
  const list = FinancingModel.listFromJSON({
    items: [summary, { ...summary, current: null, icon: null }],
    totals: { balance: 1, interestPaidYear: 2, nextInstallments: 3 },
  });

  expect(list.items[0]).toMatchObject({ id: "financing-1", status: "ACTIVE" });
  expect(list.items[0].current?.state).toBe("OPEN");
  expect(list.items[1]).toMatchObject({ current: null, icon: null });
  expect(list.totals).toEqual({
    balance: 1,
    interestPaidYear: 2,
    nextInstallments: 3,
  });
  expect(FinancingModel.listFromJSON({}).items).toEqual([]);
});

it("SHOULD map the detail with its fees, the next row AND the history page", () => {
  const detail = FinancingModel.detailResponseFromJSON({
    financing: {
      ...summary,
      createdAt: "2026-12-01T10:00:00.000Z",
      fees: [{ amount: 500, id: "fee-1", name: "Admin" }],
      installments: 25,
      interestToPay: 900000,
      next: row,
      notes: null,
      overpaid: 0,
      startMonth: "2027-01",
    },
    history: {
      items: [
        {
          amortization: 160000,
          amount: 219600,
          date: "2027-01-05",
          extra: 0,
          id: "t1",
          interest: 59600,
          mode: "REDUCE_TERM",
          transactionId: "t1",
          type: "INSTALLMENT",
        },
        {
          date: "2027-01-20",
          difference: 1240,
          id: "e1",
          installments: 10,
          type: "TERM_CHANGE",
        },
      ],
      nextCursor: "30",
    },
    schedule: [row],
  });

  expect(detail.financing.fees).toEqual([
    { amount: 500, id: "fee-1", name: "Admin" },
  ]);
  expect(detail.financing.next).toEqual(row);
  expect(detail.history.nextCursor).toBe("30");
  expect(detail.history.items[0]).toMatchObject({
    interest: 59600,
    mode: "REDUCE_TERM",
  });
  expect(detail.history.items[1]).toEqual({
    date: "2027-01-20",
    difference: 1240,
    id: "e1",
    installments: 10,
    type: "TERM_CHANGE",
  });
  expect(detail.schedule).toEqual([row]);
});

it("SHOULD default a detail without next, fees or history", () => {
  const detail = FinancingModel.detailFromJSON({ ...summary });

  expect(detail).toMatchObject({ fees: [], next: null, notes: null });
  expect(FinancingModel.historyFromJSON({})).toEqual({
    items: [],
    nextCursor: null,
  });
});

it("SHOULD map the preview, the simulation AND the amortization result", () => {
  expect(
    FinancingModel.previewFromJSON({
      firstInstallment: 1,
      lastMonth: "2029-01",
      rows: [row],
    }),
  ).toMatchObject({ firstInstallment: 1, lastMonth: "2029-01", rows: [row] });
  expect(
    FinancingModel.simulationFromJSON({
      balance: 5,
      installments: 3,
      interestSaved: 2,
      lastMonth: null,
    }),
  ).toEqual({
    balance: 5,
    installmentAmount: null,
    installments: 3,
    interestSaved: 2,
    lastMonth: null,
    nextAmortization: 0,
    nextInstallment: 0,
  });
  expect(
    FinancingModel.amortizationFromJSON({
      financing: summary,
      transactionId: "t9",
    }).transactionId,
  ).toBe("t9");
});

it("SHOULD default every field of an empty payload", () => {
  const detail = FinancingModel.detailFromJSON({});
  const list = FinancingModel.listFromJSON({ items: [{}] });

  expect(detail).toMatchObject({
    balance: 0,
    createdAt: "",
    current: null,
    fees: [],
    icon: null,
    id: "",
    installments: 0,
    interestToPay: 0,
    lastMonth: null,
    name: "",
    next: null,
    notes: null,
    overpaid: 0,
    startMonth: "",
  });
  expect(list.items[0].remainingInstallments).toBe(0);
  expect(list.totals).toEqual({
    balance: 0,
    interestPaidYear: 0,
    nextInstallments: 0,
  });
  expect(FinancingModel.previewFromJSON({})).toMatchObject({
    equivalentRate: 0,
    firstInstallment: 0,
    lastMonth: "",
    rows: [],
  });
  expect(FinancingModel.simulationFromJSON({})).toEqual({
    balance: 0,
    installmentAmount: null,
    installments: 0,
    interestSaved: 0,
    lastMonth: null,
    nextAmortization: 0,
    nextInstallment: 0,
  });
});

it("SHOULD default the fields of a schedule row, a fee, a current month AND a history item", () => {
  const detail = FinancingModel.detailResponseFromJSON({
    financing: {
      current: {},
      fees: [{}],
      next: {},
    },
    history: { items: [{ type: "TERM_CHANGE" }] },
    schedule: [{}],
  });

  expect(detail.financing.fees).toEqual([{ amount: 0, id: "", name: "" }]);
  expect(detail.financing.current).toMatchObject({
    amortization: 0,
    inboxItemId: null,
    month: "",
  });
  expect(detail.financing.next).toMatchObject({
    installment: 0,
    month: "",
    number: 0,
  });
  expect(detail.schedule[0]).toMatchObject({ balanceAfter: 0, number: 0 });
  expect(detail.history.items[0]).toEqual({
    date: "",
    id: "",
    type: "TERM_CHANGE",
  });
  expect(detail.history.nextCursor).toBeNull();
});

it("SHOULD keep the optional numbers of a history item only when they are numbers", () => {
  const page = FinancingModel.historyFromJSON({
    items: [
      {
        amortization: "x",
        extra: 5,
        id: "h1",
        mode: 3,
        transactionId: 7,
        type: "INSTALLMENT",
      },
    ],
  });

  expect(page.items[0]).toEqual({
    date: "",
    extra: 5,
    id: "h1",
    type: "INSTALLMENT",
  });
});

it("SHOULD default the amortization result AND read a missing history as empty", () => {
  expect(
    FinancingModel.amortizationFromJSON({ financing: {} }).transactionId,
  ).toBe("");
  expect(FinancingModel.listFromJSON({ items: [] }).items).toEqual([]);
});

describe("spec 171", () => {
  it("SHOULD default a summary without the new fields to SAC", () => {
    expect(
      FinancingModel.listFromJSON({ items: [summary] }).items[0],
    ).toMatchObject({
      belowMinimum: false,
      installmentAmount: null,
      minimumInstallment: null,
      termKind: "SAC",
    });
  });

  it("SHOULD map a fixed installment summary", () => {
    const item = FinancingModel.listFromJSON({
      items: [
        {
          ...summary,
          belowMinimum: true,
          installmentAmount: 300000,
          minimumInstallment: 157871,
          termKind: "FIXED_INSTALLMENT",
        },
      ],
    }).items[0];

    expect(item).toMatchObject({
      belowMinimum: true,
      installmentAmount: 300000,
      minimumInstallment: 157871,
      termKind: "FIXED_INSTALLMENT",
    });
  });

  it("SHOULD map the fixed installment preview AND the below minimum answer", () => {
    expect(
      FinancingModel.previewFromJSON({
        amortizationFirst: 142130,
        amortizationNextToLast: 288297,
        installmentAmount: 300000,
        minimumInstallment: 157871,
        sacComparison: { firstInstallment: 363042, interestTotal: 6000000 },
        termKind: "FIXED_INSTALLMENT",
      }),
    ).toMatchObject({
      amortizationFirst: 142130,
      amortizationNextToLast: 288297,
      belowMinimum: false,
      installmentAmount: 300000,
      minimumInstallment: 157871,
      sacComparison: { firstInstallment: 363042, interestTotal: 6000000 },
      termKind: "FIXED_INSTALLMENT",
    });
    expect(
      FinancingModel.previewFromJSON({
        belowMinimum: true,
        minimumInstallment: 157871,
        termKind: "FIXED_INSTALLMENT",
      }),
    ).toMatchObject({ belowMinimum: true, rows: [], sacComparison: null });
    expect(FinancingModel.previewFromJSON({})).toMatchObject({
      sacComparison: null,
      termKind: "SAC",
    });
  });

  it("SHOULD map the simulated amount AND the next amortization when sent", () => {
    expect(
      FinancingModel.simulationFromJSON({
        installmentAmount: 281871,
        nextAmortization: 143736,
      }),
    ).toMatchObject({ installmentAmount: 281871, nextAmortization: 143736 });
  });

  it("SHOULD map a payment change AND a term change back from fixed", () => {
    const { items } = FinancingModel.historyFromJSON({
      items: [
        {
          date: "2027-01-20",
          id: "p1",
          installmentAmount: 350000,
          previous: {
            installmentAmount: 300000,
            termKind: "FIXED_INSTALLMENT",
          },
          type: "PAYMENT_CHANGE",
        },
        {
          date: "2027-01-21",
          id: "t1",
          installments: 60,
          previous: { installments: 119, termKind: "SAC" },
          type: "TERM_CHANGE",
        },
      ],
    });

    expect(items[0]).toEqual({
      date: "2027-01-20",
      id: "p1",
      installmentAmount: 350000,
      previous: { installmentAmount: 300000, termKind: "FIXED_INSTALLMENT" },
      type: "PAYMENT_CHANGE",
    });
    expect(items[1].previous).toEqual({ installments: 119, termKind: "SAC" });
  });
});
