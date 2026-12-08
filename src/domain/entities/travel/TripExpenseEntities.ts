// Spec 144: the expenses of a trip, as the API lists them. Amounts are integer cents; dates are ISO days.
export enum TripGroupType {
  INSTALLMENT_PLAN = "INSTALLMENT_PLAN",
  RECURRENCE = "RECURRENCE",
  SINGLE = "SINGLE",
  SPLIT = "SPLIT",
  TRANSFER = "TRANSFER",
}

export enum TripUnlinkScope {
  ALL = "ALL",
  ONLY_THIS = "ONLY_THIS",
  THIS_AND_NEXT = "THIS_AND_NEXT",
}

// Spec 145 FR 12: the rate "1 <currency> in R$" of a day.
export interface FxRate {
  currency: string;
  date: string;
  quotedAt: string;
  rate: string;
  source: string;
}
// Spec 145 rule 22: the BRL totals of the trip beside the per-currency tiles.
export interface TripApproxTotals {
  approxBrl: number;
  approxMissing: number;
  estimatedBrl: number;
  estimatedCount: number;
}

export type TripCandidateSource = "ALL" | "FAMILY" | "PERSONAL";

export interface TripCategoryLookup {
  color: string;
  icon: string;
  id: string;
  name: string;
}

export interface TripCurrencyTotal {
  currency: string;
  planned: number;
  spent: number;
}

export interface TripExpense {
  // Spec 151: the booking the row pays.
  bookingId?: string;
  // Another member's personal row opens nothing and has no menu.
  canOpen: boolean;
  canRemove: boolean;
  categoryId: string;
  currency: string;
  date: string;
  description: string;
  // Spec 145: the BRL value is an estimate (`original` is the amount typed in the trip currency).
  estimated: boolean;
  groupId: string;
  groupType: TripGroupType;
  id: string;
  installment?: { count: number; number: number };
  kind: TripExpenseKind;
  occurrence?: { number: number };
  original?: { amount: number; currency: string; fxRate: string };
  outsideTotal: boolean;
  payer?: { id: string; name: string };
  personal: boolean;
  projected: boolean;
  sourceName?: string;
  value: number;
}

export type TripExpenseKind = "EXPENSE" | "INCOME" | "TRANSFER";

export interface TripExpensesPage {
  approx: TripApproxTotals;
  // Spec 151: the bookings the items pay (chip text).
  bookings: { id: string; kind: string; title: string }[];
  categories: TripCategoryLookup[];
  count: number;
  items: TripExpense[];
  nextCursor: null | string;
  totals: TripCurrencyTotal[];
}

export interface TripLinkCandidate {
  currency: string;
  date: string;
  description: string;
  frequency?: { interval: number; unit: string };
  groupId: string;
  groupType: TripGroupType;
  installmentCount?: number;
  projected: boolean;
  sourceName?: string;
  value: number;
}

export interface TripLinkCandidatesPage {
  items: TripLinkCandidate[];
  nextCursor: null | string;
}
