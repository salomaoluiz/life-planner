import { SettlementSummary } from "@domain/entities/travel/TripSettlementEntities";

export interface BulkSharesResult {
  changed: number;
}
export interface GuestExpenseResult {
  expenseId: string;
  item: SplitItem;
}
// Spec 159. Money is BRL cents unless a field says otherwise.
export type ShareMode = "AMOUNTS" | "EQUAL" | "WEIGHTS";
export interface SharePerson {
  amount: null | number;
  part: number;
  travelerId: string;
  weight: null | number;
}
export interface SharePersonInput {
  amount?: number;
  travelerId: string;
  weight?: number;
}

export interface ShareResult {
  item: SplitItem;
  shareId: string;
}
export type ShareState = "OURS" | "SHARED" | "UNDECIDED";
export interface ShareTarget {
  id: string;
  kind: ShareTargetKind;
}
export type ShareTargetKind =
  | "GUEST_EXPENSE"
  | "INSTALLMENT_PLAN"
  | "RECURRENCE"
  | "SPLIT"
  | "TRANSACTION";
export type SplitDefaultRule = "EQUAL_ALL" | "NONE";
export interface SplitGroup {
  key: string;
  name: null | string;
  // Spec 160: `net` is the balance after settlements, `splitNet` the one of the split alone.
  net: number;
  paid: number;
  paidOut: number;
  received: number;
  settled: boolean;
  share: number;
  splitNet: number;
  travelerIds: string[];
}
export interface SplitItem {
  amount?: number;
  amountBrl: number;
  amountsAdjusted: boolean;
  categoryId: null | string;
  currency?: string;
  date: string;
  description: string;
  estimated: boolean;
  fxRate?: null | string;
  mode: null | ShareMode;
  ourShare: number;
  paidByTravelerId?: string;
  parts: null | { shared: number; total: number };
  payer: string;
  people: SharePerson[];
  projected: boolean;
  state: ShareState;
  target: ShareTarget;
}
export interface SplitItemsPage {
  items: SplitItem[];
  nextCursor: null | string;
}
export type SplitItemsState = "ALL" | "GUEST" | "OURS" | "SHARED" | "UNDECIDED";
export interface SplitPerson {
  paid: number;
  share: number;
  travelerId: string;
}
export interface SplitTotals {
  divided: number;
  estimatedCount: number;
  householdCost: number;
  paidByOthers: number;
  projectedShared: number;
}
export interface TravelerSharesUsage {
  id: string;
  name: string;
  paidCount: number;
  // Spec 160 FR 28: settlements the traveler is on; any blocks the removal.
  settlementCount: number;
  shareCount: number;
}
export interface TripSplit {
  available: boolean;
  counts?: {
    guestExpenses: number;
    ours: number;
    shared: number;
    undecided: number;
  };
  defaultRule?: SplitDefaultRule;
  enabled: boolean;
  groups: SplitGroup[];
  missingRate: string[];
  people: SplitPerson[];
  settlement?: SettlementSummary;
  totals?: SplitTotals;
}
