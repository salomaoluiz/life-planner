// Spec 167: one active financing for the list, the detail and the modals of the perf tests.
const summary = {
  accountId: "6f1c2b9e-1d2a-4c55-9a7e-0b8e3c1f2a10",
  amortizedTotal: 160000,
  balance: 3840000,
  belowMinimum: false,
  categoryId: "d5482c1f-c30d-4bbc-b151-d95145bae71b",
  color: null,
  current: {
    amortization: 160000,
    fees: 0,
    inboxItemId: null,
    installment: 219600,
    interest: 59600,
    month: "2027-01",
    state: "OPEN",
  },
  equivalentRate: 19.4205,
  feesTotal: 0,
  icon: null,
  id: "f1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10",
  installmentAmount: null,
  interestPaid: 59600,
  lastMonth: "2029-01",
  minimumInstallment: null,
  mode: "REDUCE_INSTALLMENT",
  monthlyRate: 1.49,
  name: "Car",
  owner: "USER",
  ownerId: "5fb9220d-9b0f-4d32-a248-6492457c3890",
  paidOffMonth: null,
  paymentDay: 5,
  percentPaidBp: 400,
  principal: 4000000,
  rateUnit: "MONTH",
  rateValue: 1.49,
  remainingInstallments: 25,
  status: "ACTIVE",
  termKind: "SAC",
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
const financingList = {
  items: [summary],
  totals: {
    balance: 3840000,
    interestPaidYear: 59600,
    nextInstallments: 219600,
  },
};
const financingDetail = {
  financing: {
    ...summary,
    createdAt: "2026-12-01T10:00:00.000Z",
    fees: [],
    installments: 25,
    interestToPay: 900000,
    next: row,
    notes: null,
    overpaid: 0,
    startMonth: "2027-01",
  },
  history: { items: [], nextCursor: null },
  schedule: [row],
};

export { financingDetail, financingList };
