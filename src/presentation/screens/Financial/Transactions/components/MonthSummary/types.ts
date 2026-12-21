import { CurrencyCode } from "@domain/entities/financial/Currency";

import { SummaryTableColumn, SummaryTableLabels } from "./FavoriteTable";

interface MonthSummaryProps {
  balanceCents: number;
  balanceLabel: string;
  // Spec 094.2: the favorite | total table; without it (or empty) the card is the single-figure one.
  columns?: SummaryTableColumn[];
  // Spec 103: the currency of every figure (BRL when omitted).
  currency?: CurrencyCode;
  errorMessage: string;
  expenseCents: number;
  expensesLabel: string;
  expenseTestID?: string;
  // Spec 166 FR 20: the open "To record" items inside to pay / to receive (cents of each side).
  inbox?: { count: number; expenseCents: number; incomeCents: number };
  incomeCents: number;
  incomesLabel: string;
  incomeTestID?: string;
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
  // Spec 034 FR 15: what series will add to a future month; the line is hidden when both are zero.
  projectedExpenseCents?: number;
  projectedIncomeCents?: number;
  projectedLabel?: string;
  projectedTestID?: string;
  retryLabel: string;
  rowA11yLabel?: (label: string, values: string[]) => string;
  scopeLabel: string;
  scopeTestID?: string;
  tableLabels?: SummaryTableLabels;
  tableTestID?: string;
  testID?: string;
  toPayCents?: number;
  toPayLabel?: string;
  toPayTestID?: string;
  toReceiveCents?: number;
  toReceiveLabel?: string;
  toReceiveTestID?: string;
  // Spec 061: a change is still being saved; the figures are the old ones.
  updating?: boolean;
  // Fix-7 B: "{{scope}} · values in {{currency}}", the subtitle of the compact card (symbols are dropped from cells).
  valuesInLabel?: string;
  // Fix-7 C: the caption under a result that includes the projected.
  withProjectedLabel?: string;
}

export type { MonthSummaryProps };
