import { BudgetState } from "@domain/entities/travel/TripBudgetEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";

// Spec 148 section 7: the trip report and the comparison. Amounts are BRL cents, shares are basis points.
export enum TripPhase {
  AFTER = "AFTER",
  BEFORE = "BEFORE",
  DURING = "DURING",
}

export interface TripCompare {
  categories: TripCompareCategory[];
  marks: Record<string, null | TripCompareMarks>;
  trips: TripCompareTrip[];
}

export interface TripCompareCandidate {
  endDate: string;
  id: string;
  name: string;
  startDate: string;
  status: TripStatus;
}

export interface TripCompareCandidatesPage {
  defaultIds: string[];
  items: TripCompareCandidate[];
  nextCursor: null | string;
}

export interface TripCompareCategory {
  amounts: Record<string, number>;
  key: string;
  marks: null | TripCompareMarks;
  // `null` is "No category".
  name: null | string;
  perDay: Record<string, number>;
}

export interface TripCompareMarks {
  highest: string;
  lowest: string;
}

export interface TripCompareTrip {
  // `null` when the trip has no budget.
  budgetUsedBp: null | number;
  days: number;
  id: string;
  name: string;
  partial: boolean;
  perDay: number;
  perPerson: number;
  perPersonPerDay: number;
  status: TripStatus;
  total: number;
  travelers: number;
}

export interface TripReport {
  budget: null | TripReportBudget;
  categories: TripReportCategory[];
  // Spec 163 FR 22: "Closed on" under the title.
  closedAt: null | string;
  currencies: TripReportCurrency[];
  days: TripReportDay[];
  // Spec 162 FR 23: gain positive, loss negative; not part of the trip total.
  exchangeResult: null | { brl: number; exchanges: number };
  // Spec 163 FR 22: the IOF paid on confirmed estimates (BRL cents), 0 when none.
  iofPaid: number;
  lookups: {
    categories: TripReportCategoryLookup[];
    users: { id: string; name: string }[];
  };
  partial: boolean;
  payers: TripReportPayer[];
  phases: TripReportPhases;
  summary: TripReportSummary;
  trip: TripReportTrip;
}

export interface TripReportBudget {
  lines: TripReportBudgetLine[];
  other: TripReportBudgetOther;
  total: number;
  usedBp: number;
}

export interface TripReportBudgetLine {
  actual: number;
  budgeted: number;
  categoryId: string;
  difference: number;
  lineId: string;
  state: BudgetState;
}

export interface TripReportBudgetOther {
  actual: number;
  budgeted: null | number;
  difference: null | number;
  state: BudgetState;
}

export interface TripReportCategory {
  amount: number;
  bp: number;
  // `null` is "No category".
  categoryId: null | string;
  children: { amount: number; categoryId: string }[];
}

export interface TripReportCategoryLookup {
  color: string;
  icon: string;
  id: string;
  name: string;
  parentId: null | string;
}

export interface TripReportCurrency {
  brl: number;
  currency: string;
  original: number;
  // Average rate with 4 decimals; `null` for BRL.
  rate: null | string;
}

export interface TripReportDay {
  amount: number;
  date: string;
}

export interface TripReportPayer {
  amount: number;
  bp: number;
  kind: "FAMILY" | "USER";
  userId: null | string;
}

export interface TripReportPhases {
  after: number;
  before: number;
  during: number;
  duringPerDay: number;
}

export interface TripReportSummary {
  approxMissing: number;
  averageSoFar: null | number;
  days: number;
  estimated: number;
  perDay: number;
  perPerson: number;
  perPersonPerDay: number;
  plannedStillToCome: number;
  total: number;
}

export interface TripReportTrip {
  currency: null | string;
  endDate: string;
  id: string;
  name: string;
  startDate: string;
  status: TripStatus;
  travelerCount: number;
}
