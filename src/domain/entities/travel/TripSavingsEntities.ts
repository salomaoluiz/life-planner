export interface SavingsGoal {
  alreadyPaid: number;
  deadline: string;
  followBudget: boolean;
  id: string;
  left: number;
  monthsLeft: null | number;
  percentBp: number;
  perMonth: null | number;
  previousMonth: null | { needed: number; saved: number };
  readOnly: boolean;
  // Only a FINISHED goal: the figures at the deadline.
  result: null | SavingsResult;
  saved: number;
  sources: SavingsSource[];
  state: SavingsGoalState;
  target: number;
  targetSource: "BUDGET" | "FIXED";
  thisMonth: null | number;
  transfer: null | SavingsTransfer;
}

export interface SavingsGoalResult {
  goal: null | SavingsGoal;
  readOnly: boolean;
  // The save removed the link of the monthly transfer (its destination left the sources).
  transferUnlinked: boolean;
}

// Spec 161: the savings goal of a trip. Amounts are BRL cents, percents are basis points.
export type SavingsGoalState =
  | "BEHIND"
  | "DONE"
  | "FINISHED"
  | "ON_TRACK"
  | "PLAN_ONLY";

export interface SavingsResult {
  alreadyPaid: number;
  at: string;
  percentBp: number;
  saved: number;
  total: number;
}

export interface SavingsSource {
  accountId?: string;
  accountType?: string;
  archived: boolean;
  assetClass?: string;
  assetId?: string;
  cap: null | number;
  counted: number;
  currency?: string;
  id: string;
  kind: SavingsSourceKind;
  name: string;
  rateMissing: boolean;
  value: number;
  valueKind?: string;
}

export interface SavingsSourceCandidates {
  accounts: {
    balance: number;
    currency: string;
    id: string;
    name: string;
    type: string;
  }[];
  assets: { assetClass: string; id: string; name: string; value: number }[];
}

export type SavingsSourceKind = "ACCOUNT" | "ASSET";

export interface SavingsTransfer {
  amount: number;
  belowNeed: boolean | null;
  dayOfMonth: number;
  endDate: null | string;
  fromAccountName: string;
  // The occurrence the "Adjust" edit opens (the next unpaid one, else the latest).
  nextTransferId: null | string;
  recurrenceId: string;
  toAccountName: string;
}
