import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  MatrixResult,
  MatrixReviewTag,
} from "@domain/entities/investment/MatrixEntities";

export interface InvestmentAssetReviews {
  enabled: boolean;
  items: InvestmentReview[];
  nextCursor: null | string;
  nextReviewOn: null | string;
}

export interface InvestmentMarkReviewedResult {
  matrix: MatrixResult | null;
  nextReviewOn: string;
  review: InvestmentReview;
}

export interface InvestmentPostponeResult {
  nextReviewOn: string;
  undoUntil: string;
}

// Spec 141: spaced reviews. Money in BRL cents (the unit price in the asset currency), percentages in basis points,
// dates `YYYY-MM-DD`.
export interface InvestmentReview {
  byName: string;
  id: string;
  matrix: MatrixReviewTag | null;
  note: null | string;
  reviewedOn: string;
  snapshot: InvestmentReviewSnapshot;
}

export interface InvestmentReviewCounts {
  dueToday: number;
  neverReviewed: number;
  overdue: number;
  total: number;
}

export interface InvestmentReviewFeatured {
  asset: {
    assetClass: InvestmentAssetClass;
    currency: string;
    id: string;
    name: string;
    ticker: null | string;
  };
  // Negative = overdue.
  daysUntilDue: number;
  lastReview: InvestmentReview | null;
  nextReviewOn: string;
  now: {
    currentValueCents: number;
    portfolioBp: null | number;
    quantity: null | string;
    resultBp: null | number;
    score: null | number;
    unitPriceCents: null | number;
  };
  sinceLastReview: null | {
    incomesReceivedCents: number;
    operations: Record<string, number>;
  };
}

export interface InvestmentReviewQueueItem {
  assetClass: InvestmentAssetClass;
  assetId: string;
  lastReviewedOn: null | string;
  name: string;
  nextReviewOn: string;
  ticker: null | string;
}

export interface InvestmentReviews {
  agenda: { assetId: string; nextReviewOn: string }[];
  capacityPerDay: number;
  counts: InvestmentReviewCounts;
  featured: InvestmentReviewFeatured | null;
  queue: {
    overdue: InvestmentReviewQueueItem[];
    today: InvestmentReviewQueueItem[];
    upcoming: InvestmentReviewQueueItem[];
  };
  quotes: { asOf: null | string; stale: boolean };
  settings: InvestmentReviewSettings;
}

export interface InvestmentReviewSettings {
  enabled: boolean;
  ownerId: string;
  windowMonths: number;
}

export interface InvestmentReviewSettingsResult {
  counts: InvestmentReviewCounts;
  settings: InvestmentReviewSettings;
}

export interface InvestmentReviewSnapshot {
  costCents: number;
  currency: string;
  currentValueCents: number;
  portfolioBp: null | number;
  quantity: null | string;
  quoteAsOf: null | string;
  resultBp: null | number;
  score: null | number;
  unitPriceCents: null | number;
}

export interface InvestmentReviewsSummary {
  counts: InvestmentReviewCounts;
  dueAssetIds: string[];
  enabled: boolean;
  longestAgo: null | {
    assetId: string;
    days: number;
    name: string;
    ticker: null | string;
  };
}
