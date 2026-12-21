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
    installments: 3,
    interestSaved: 2,
    lastMonth: null,
    nextInstallment: 0,
  });
  expect(
    FinancingModel.amortizationFromJSON({
      financing: summary,
      transactionId: "t9",
    }).transactionId,
  ).toBe("t9");
});
