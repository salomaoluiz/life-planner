export interface ClosingBookings {
  count: number;
  first: null | {
    bookingId: string;
    currency: string;
    leftToPay: number;
    title: string;
  };
}

export interface ClosingGroup {
  accountId?: string;
  closingDate?: string;
  count: number;
  creditCardId?: string;
  dueDate?: string;
  estimatedBrl: number;
  invoiceMonth?: string;
  key: string;
  kind: ClosingGroupKind;
  name: string;
  state?: ClosingGroupState;
}

// Spec 163: the closing of a trip. Money is BRL cents unless stated; rates are decimal strings with 6 places.
export type ClosingGroupKind = "ACCOUNT" | "CARD";

export interface ClosingGroupRows {
  averageRate: null | string;
  group: ClosingGroup;
  iofBp: number;
  rows: ClosingRow[];
}

export type ClosingGroupState = "CLOSED" | "OPEN" | "PAID";

export interface ClosingLeftover {
  accountId: string;
  amount: number;
  brl: number;
  currency: string;
  name: string;
}

export interface ClosingRow {
  date: string;
  description: string;
  fxRate: null | string;
  id: string;
  invoicePaid: boolean;
  originalAmount: null | number;
  originalCurrency: null | string;
  value: number;
}

export interface ClosingSettlements {
  pending: boolean;
  summary: null | {
    amount: number;
    debtorName: string;
    householdOwes: boolean;
    moreCount: number;
  };
}

export interface ConfirmedAmount {
  id: string;
  iofAmount: null | number;
  value: number;
}

export type ConfirmErrorCode =
  | "ARCHIVED_FAMILY"
  | "FORBIDDEN_ROW"
  | "INVOICE_PAID"
  | "NO_ORIGINAL_AMOUNT"
  | "NOT_ESTIMATED"
  | "NOT_FOUND"
  | "VALUE_NOT_POSITIVE";

export interface ConfirmItem {
  accept?: true;
  base?: number;
  id: string;
  rate?: string;
}

export interface TripClosing {
  bookingsLeftToPay: ClosingBookings | null;
  closedAt: null | string;
  estimated: {
    count: number;
    estimatedBrl: number;
    groups: ClosingGroup[];
    others: { count: number; name: string; userId: string }[];
    othersCount: number;
  };
  iofBp: number;
  leftovers: ClosingLeftover[];
  pendingTotal: number;
  readOnly: boolean;
  settlements: ClosingSettlements | null;
  status: string;
  summary: {
    budget: null | { amount: number; state: string; usedBp: number };
    estimatesMayChange: number;
    exchangeResult: null | { brl: number };
    iofPaid: number;
    savingsGoal: null | { reachedBp: number; state: string };
    totalBrl: null | number;
  };
  unpaid: {
    count: number;
    first: null | { description: string; transactionId: string; value: number };
  };
}
