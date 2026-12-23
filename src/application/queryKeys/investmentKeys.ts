// Spec 102: every investment query key lives here, under one root, so a write invalidates exactly the screens it moves.
type Key = string[];

const ROOT = "investment";

export const investmentKeys = {
  all: (): Key => [ROOT],
  allocation: (ownerId: string): Key => [ROOT, "allocation", ownerId],
  asset: (id: string): Key => [ROOT, "asset", id],
  assetAnalysis: (assetId: string): Key => [ROOT, "asset-analysis", assetId],
  assetAnalysisForm: (assetId: string): Key => [
    ROOT,
    "asset-analysis-form",
    assetId,
  ],
  assetAnalysisHistory: (assetId: string, filters: string): Key => [
    ROOT,
    "asset-analysis-history",
    assetId,
    filters,
  ],
  assetReviews: (assetId: string): Key => [ROOT, "asset-reviews", assetId],
  assets: (status: string): Key => [ROOT, "assets", status],
  contribution: (key: string): Key => [ROOT, "contribution", key],
  dashboard: (key: string): Key => [ROOT, "dashboard", key],
  dataSources: (): Key => [ROOT, "data-sources"],
  fixedIncomePreview: (id: string, key: string): Key => [
    ROOT,
    "fixed-income-preview",
    id,
    key,
  ],
  fixedIncomeSimulation: (key: string): Key => [
    ROOT,
    "fixed-income-simulation",
    key,
  ],
  homeSummary: (ownersKey: string): Key => [ROOT, "home-summary", ownersKey],
  marketIndexes: (): Key => [ROOT, "market-indexes"],
  marketIndexHistory: (index: string, from: string, to: string): Key => [
    ROOT,
    "market-index-history",
    index,
    from,
    to,
  ],
  matrixGroups: (ownerId: string, archived: boolean): Key => [
    ROOT,
    "matrix-groups",
    ownerId,
    archived ? "all" : "active",
  ],
  matrixTemplate: (locale: string): Key => [ROOT, "matrix-template", locale],
  priceHistory: (id: string, range: string): Key => [
    ROOT,
    "price-history",
    id,
    range,
  ],
  reinvestmentSettings: (ownerId: string): Key => [
    ROOT,
    "reinvestment-settings",
    ownerId,
  ],
  reviewContext: (assetId: string): Key => [ROOT, "review-context", assetId],
  reviews: (ownerId: string): Key => [ROOT, "reviews", ownerId],
  reviewsSummary: (ownerKey: string): Key => [
    ROOT,
    "reviews-summary",
    ownerKey,
  ],
  tickerSearch: (market: string, q: string): Key => [
    ROOT,
    "ticker-search",
    market,
    q,
  ],
};
