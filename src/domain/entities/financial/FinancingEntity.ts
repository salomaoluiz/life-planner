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
  installments?: number;
  interest?: number;
  mode?: FinancingMode;
  transactionId?: string;
  type: FinancingHistoryType;
}

interface FinancingHistoryPageEntity {
  items: FinancingHistoryItemEntity[];
  nextCursor: null | string;
}

type FinancingHistoryType =
  | "BALANCE_ADJUSTMENT"
  | "EXTRA_PAYMENT"
  | "INSTALLMENT"
  | "TERM_CHANGE";

// The panel of a FINANCING inbox item (spec 167 §7): what the installment is made of.
interface FinancingItemPanelEntity {
  amortization: number;
  color: null | string;
  fees: number;
  icon: null | string;
  id: string;
  interest: number;
  mode: FinancingMode;
  month: string;
  name: string;
}

interface FinancingListEntity {
  items: FinancingSummaryEntity[];
  totals: FinancingTotalsEntity;
}

// Spec 167: financings (SAC). Same enum values as the API; money in integer cents, months `YYYY-MM`, dates
// `YYYY-MM-DD` (calendar days, never converted to instants).
type FinancingMode = "REDUCE_INSTALLMENT" | "REDUCE_TERM";

interface FinancingPreviewEntity {
  equivalentRate: number;
  firstInstallment: number;
  installments: number;
  interestTotal: number;
  lastInstallment: number;
  lastMonth: string;
  monthlyAmortization: number;
  monthlyRate: number;
  rows: FinancingScheduleRowEntity[];
}

type FinancingRateUnit = "MONTH" | "YEAR";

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
  installments: number;
  interestSaved: number;
  lastMonth: null | string;
  nextInstallment: number;
}

type FinancingStatus = "ACTIVE" | "ARCHIVED" | "PAID_OFF";

interface FinancingSummaryEntity {
  accountId: string;
  amortizedTotal: number;
  balance: number;
  categoryId: string;
  color: null | string;
  current: FinancingCurrentEntity | null;
  equivalentRate: number;
  feesTotal: number;
  icon: null | string;
  id: string;
  interestPaid: number;
  lastMonth: null | string;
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
}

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
  FinancingHistoryType,
  FinancingItemPanelEntity,
  FinancingListEntity,
  FinancingMode,
  FinancingPreviewEntity,
  FinancingRateUnit,
  FinancingScheduleRowEntity,
  FinancingSimulationEntity,
  FinancingStatus,
  FinancingSummaryEntity,
  FinancingTotalsEntity,
};
