export interface SettlementCandidate {
  accountId: string;
  categoryId: string;
  date: string;
  description: string;
  id: string;
  value: number;
}
export interface SettlementCandidates {
  accounts: Record<string, { name: string }>;
  categories: Record<string, { name: string }>;
  items: SettlementCandidate[];
}
export type SettlementFinanceMode = "CREATE" | "LINK" | "NONE";
// Spec 160. Money is minor units of `currency`; `amountBrl` is BRL cents. `from` and `to` are the group keys the
// split uses (HOUSEHOLD, GROUP:<id>, TRAVELER:<id>), null when the people left the trip.
export type SettlementKind = "PAYMENT" | "WAIVED";
export interface SettlementPayment {
  from: string;
  to: string;
}
export interface SettlementsPage {
  items: TripSettlement[];
  nextCursor: null | string;
}
export interface SettlementSummary {
  allSettled: boolean;
  count: number;
  last: null | {
    amountBrl: number;
    date: string;
    from: null | string;
    id: string;
    to: null | string;
  };
  leftToSettle: number;
  paid: number;
  received: number;
  suggestion: SuggestedPayment[];
}
export interface SuggestedPayment {
  amount: number;
  from: string;
  to: string;
}
export interface TripSettlement {
  amount: number;
  amountBrl: number;
  canEdit: boolean;
  currency: string;
  date: string;
  financeMode: SettlementFinanceMode;
  from: null | string;
  fromTravelerIds: string[];
  fxRate: null | string;
  fxRateSource: null | string;
  id: string;
  internal: boolean;
  kind: SettlementKind;
  note: null | string;
  overpaid?: boolean;
  to: null | string;
  toTravelerIds: string[];
  transaction: null | {
    accountId: null | string;
    accountName: null | string;
    id: string;
    redacted: boolean;
  };
}
