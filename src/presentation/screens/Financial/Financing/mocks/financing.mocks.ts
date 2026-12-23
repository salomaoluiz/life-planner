import {
  FinancingDetailEntity,
  FinancingPreviewEntity,
  FinancingScheduleRowEntity,
  FinancingSummaryEntity,
} from "@domain/entities/financial/FinancingEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

const row: FinancingScheduleRowEntity = {
  amortization: 160000,
  balanceAfter: 3840000,
  fees: 0,
  installment: 219600,
  interest: 59600,
  month: "2027-01",
  number: 1,
};

const summary: FinancingSummaryEntity = {
  accountId: "account-1",
  amortizedTotal: 160000,
  balance: 3840000,
  belowMinimum: false,
  categoryId: "category-1",
  color: null,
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
  icon: null,
  id: "financing-1",
  installmentAmount: null,
  interestPaid: 59600,
  lastMonth: "2029-01",
  minimumInstallment: null,
  mode: "REDUCE_INSTALLMENT",
  monthlyRate: 1.49,
  name: "Car",
  owner: OwnerType.USER,
  ownerId: "owner-1",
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

const detail: FinancingDetailEntity = {
  ...summary,
  createdAt: "2026-12-01T10:00:00.000Z",
  fees: [{ amount: 500, id: "fee-1", name: "Admin" }],
  installments: 25,
  interestToPay: 900000,
  next: row,
  notes: null,
  overpaid: 0,
  startMonth: "2027-01",
};

// Spec 171: a financing paid by a fixed installment of R$ 3.000,00.
const fixedSummary: FinancingSummaryEntity = {
  ...summary,
  installmentAmount: 300000,
  minimumInstallment: 157871,
  termKind: "FIXED_INSTALLMENT",
};

const fixedDetail: FinancingDetailEntity = {
  ...detail,
  ...fixedSummary,
};

const fixedPreview: FinancingPreviewEntity = {
  amortizationFirst: 142130,
  amortizationNextToLast: 288297,
  belowMinimum: false,
  equivalentRate: 10.5,
  firstInstallment: 300000,
  installmentAmount: 300000,
  installments: 87,
  interestTotal: 7267592,
  lastInstallment: 77102,
  lastMonth: "2034-03",
  minimumInstallment: 157871,
  monthlyAmortization: 142130,
  monthlyRate: 0.8355,
  rows: [
    { ...row, amortization: 142130, installment: 300000, interest: 149140 },
  ],
  sacComparison: { firstInstallment: 363042, interestTotal: 6000000 },
  termKind: "FIXED_INSTALLMENT",
};

export { detail, fixedDetail, fixedPreview, fixedSummary, row, summary };
