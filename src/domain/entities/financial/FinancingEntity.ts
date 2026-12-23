import { OwnerType } from "@domain/entities/user/OwnerEntity";

interface FinancingAmortizationResultEntity {
  financing: FinancingDetailEntity;
  transactionId: string;
}
interface FinancingCurrentEntity {
  amortization: number;
  fees: number;
  inboxItemId: null | string;
  installment: number;
  interest: number;
  month: string;
  state: FinancingCurrentState;
}
type FinancingCurrentState = "DISCARDED" | "OPEN" | "OVERDUE" | "RECORDED";
interface FinancingDetailEntity extends FinancingSummaryEntity {
  createdAt: string;
  fees: FinancingFeeEntity[];
  installments: number;
  interestToPay: number;
  next: FinancingScheduleRowEntity | null;
  notes: null | string;
  overpaid: number;
  startMonth: string;
}
interface FinancingDetailResponseEntity {
  financing: FinancingDetailEntity;
  history: FinancingHistoryPageEntity;
  schedule: FinancingScheduleRowEntity[];
}

interface FinancingFeeEntity {
  amount: number;
  id: string;
  name: string;
}

interface FinancingHistoryItemEntity {
  amortization?: number;
  amount?: number;
  date: string;
  difference?: number;
  extra?: number;
  id: string;
  installmentAmount?: number;
  installments?: number;
  interest?: number;
  mode?: FinancingMode;
  previous?: FinancingHistoryPrevious;
  transactionId?: string;
  type: FinancingHistoryType;
}

// Spec 171 FR 12: what a TERM_CHANGE / PAYMENT_CHANGE replaced.
interface FinancingHistoryPrevious {
  installmentAmount?: number;
  installments?: number;
  termKind: FinancingTermKind;
}

interface FinancingHistoryPageEntity {
  items: FinancingHistoryItemEntity[];
  nextCursor: null | string;
}

type FinancingHistoryType =
  | "BALANCE_ADJUSTMENT"
  | "EXTRA_PAYMENT"
  | "INSTALLMENT"
  | "PAYMENT_CHANGE"
  | "TERM_CHANGE";

// The panel of a FINANCING inbox item (spec 167 §7): what the installment is made of.
interface FinancingItemPanelEntity {
  amortization: number;
  color: null | string;
  fees: number;
  icon: null | string;
  id: string;
  installmentAmount: null | number;
  interest: number;
  mode: FinancingMode;
  month: string;
  name: string;
  termKind: FinancingTermKind;
}

interface FinancingListEntity {
  items: FinancingSummaryEntity[];
  totals: FinancingTotalsEntity;
}

// Spec 167: financings (SAC). Same enum values as the API; money in integer cents, months `YYYY-MM`, dates
// `YYYY-MM-DD` (calendar days, never converted to instants).
type FinancingMode = "REDUCE_INSTALLMENT" | "REDUCE_TERM";

// Spec 171 §7: the fixed-installment fields are null / zero for a SAC preview.
interface FinancingPreviewEntity {
  amortizationFirst: number;
  amortizationNextToLast: number;
  belowMinimum: boolean;
  equivalentRate: number;
  firstInstallment: number;
  installmentAmount: null | number;
  installments: number;
  interestTotal: number;
  lastInstallment: number;
  lastMonth: string;
  minimumInstallment: null | number;
  monthlyAmortization: number;
  monthlyRate: number;
  rows: FinancingScheduleRowEntity[];
  sacComparison: FinancingSacComparisonEntity | null;
  termKind: FinancingTermKind;
}

type FinancingRateUnit = "MONTH" | "YEAR";

interface FinancingSacComparisonEntity {
  firstInstallment: number;
  interestTotal: number;
}

interface FinancingScheduleRowEntity {
  amortization: number;
  balanceAfter: number;
  fees: number;
  installment: number;
  interest: number;
  month: string;
  number: number;
}

interface FinancingSimulationEntity {
  balance: number;
  // Spec 171 §7: the amount after the simulated change (kept for reduce term, V' for reduce installment).
  installmentAmount: null | number;
  installments: number;
  interestSaved: number;
  lastMonth: null | string;
  // Spec 171 FR 9: amortization of the month after the simulated payment (fixed installment); absent when the API does not send it.
  nextAmortization?: number;
  nextInstallment: number;
}

type FinancingStatus = "ACTIVE" | "ARCHIVED" | "PAID_OFF";

interface FinancingSummaryEntity {
  accountId: string;
  amortizedTotal: number;
  balance: number;
  belowMinimum: boolean;
  categoryId: string;
  color: null | string;
  current: FinancingCurrentEntity | null;
  equivalentRate: number;
  feesTotal: number;
  icon: null | string;
  id: string;
  installmentAmount: null | number;
  interestPaid: number;
  lastMonth: null | string;
  minimumInstallment: null | number;
  mode: FinancingMode;
  monthlyRate: number;
  name: string;
  owner: OwnerType;
  ownerId: string;
  paidOffMonth: null | string;
  paymentDay: number;
  percentPaidBp: number;
  principal: number;
  rateUnit: FinancingRateUnit;
  rateValue: number;
  remainingInstallments: number;
  status: FinancingStatus;
  termKind: FinancingTermKind;
}

// Spec 171: SAC (decreasing installment) or a fixed installment amount.
type FinancingTermKind = "FIXED_INSTALLMENT" | "SAC";

interface FinancingTotalsEntity {
  balance: number;
  interestPaidYear: number;
  nextInstallments: number;
}

export type {
  FinancingAmortizationResultEntity,
  FinancingCurrentEntity,
  FinancingCurrentState,
  FinancingDetailEntity,
  FinancingDetailResponseEntity,
  FinancingFeeEntity,
  FinancingHistoryItemEntity,
  FinancingHistoryPageEntity,
  FinancingHistoryPrevious,
  FinancingHistoryType,
  FinancingItemPanelEntity,
  FinancingListEntity,
  FinancingMode,
  FinancingPreviewEntity,
  FinancingRateUnit,
  FinancingSacComparisonEntity,
  FinancingScheduleRowEntity,
  FinancingSimulationEntity,
  FinancingStatus,
  FinancingSummaryEntity,
  FinancingTermKind,
  FinancingTotalsEntity,
};
