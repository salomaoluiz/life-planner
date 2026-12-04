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
  // Another member's personal row opens nothing and has no menu.
  canOpen: boolean;
  canRemove: boolean;
  categoryId: string;
  currency: string;
  date: string;
  description: string;
  groupId: string;
  groupType: TripGroupType;
  id: string;
  installment?: { count: number; number: number };
  kind: TripExpenseKind;
  occurrence?: { number: number };
  outsideTotal: boolean;
  payer?: { id: string; name: string };
  personal: boolean;
  projected: boolean;
  sourceName?: string;
  value: number;
}

export type TripExpenseKind = "EXPENSE" | "INCOME" | "TRANSFER";

export interface TripExpensesPage {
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
