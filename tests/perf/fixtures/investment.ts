import { USER_ID } from "./user";

// Spec 102: raw API answers of the investment endpoints.
const position = {
  averagePrice: "9.82200000",
  cost: 1178640,
  currentUnitPrice: "10.53",
  currentValue: 1263600,
  currentValueDate: "2026-11-01",
  openResult: 84960,
  openResultPercent: 0.0721,
  quantity: "1200",
  realizedResult: 31790,
};

const investmentAsset = {
  archivedAt: null,
  assetClass: "BR_STOCK",
  currency: "BRL",
  id: "asset-1",
  name: "Itaúsa PN",
  operationCount: 1,
  owner: "USER",
  ownerId: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
  position,
  status: "ACTIVE",
  ticker: "ITSA4",
};

const investmentDetail = {
  ...investmentAsset,
  operations: [
    {
      accountId: null,
      costRemoved: null,
      date: "2026-06-10",
      fees: [],
      feesTotal: 0,
      generateTransaction: false,
      gross: 1178640,
      id: "op-1",
      quantity: "1200",
      realizedResult: null,
      total: 1178640,
      transactionId: null,
      type: "BUY",
      unitPrice: "9.822",
    },
  ],
  valuations: [
    { date: "2026-11-01", id: "val-1", source: "MANUAL", unitPrice: "10.53" },
  ],
};

// Spec 109: the home section answer (API shape).
const investmentsSummary = {
  currency: "BRL",
  currentValueCents: 1263600,
  hasPositions: true,
  income: { count: 0, month: "2026-11", pendingSuggestions: 0, totalCents: 0 },
  investedCents: 1178640,
  nextMaturity: null,
  quotes: { asOf: null, manualCount: 1, stale: false, withoutPrice: 0 },
  resultBasisPoints: 721,
  resultCents: 84960,
};

// Spec 110: the investments overview, one asset and one month of data.
const investmentsDashboard = {
  allocation: [{ assetClass: "BR_STOCK", share: 1, value: 120000 }],
  incomes: [
    {
      byType: { DIVIDEND: 1, INTEREST: 0, JCP: 0, OTHER: 0, YIELD: 0 },
      date: "2026-11-30",
      planned: 0,
      received: 5000,
    },
  ],
  period: { bucket: "MONTH", from: "2025-12-01", to: "2026-11-04" },
  ranking: [
    {
      assetClass: "BR_STOCK",
      assetId: "asset-1",
      currency: "BRL",
      name: "Itausa PN",
      openResult: 20000,
      openResultPercent: 0.2,
      share: 1,
      ticker: "ITSA4",
      value: 120000,
      valueKind: "QUOTE",
    },
  ],
  series: [{ date: "2026-11-04", invested: 100000, marketValue: 120000 }],
  summary: {
    assetsWithoutValue: 0,
    currentValue: 120000,
    historyStartsAt: null,
    incomePlanned: 0,
    incomeReceived: 5000,
    invested: 100000,
    openResult: 20000,
    openResultPercent: 0.2,
    operationsWithoutFxRate: 0,
    realizedResult: 0,
    salesCount: 0,
    staleQuotes: 0,
  },
};

// Spec 113: the stored market indexes and the history of one of them (API shape).
const marketIndexes = {
  cdi: {
    annual: "14.90",
    daily: "0.05513100",
    date: "2026-11-11",
    followers: 1,
    lastChangeDate: "2026-06-18",
    stale: false,
  },
  fx: [{ pair: "USD-BRL", quotedAt: "2026-11-12T11:05:00Z", rate: "5.350000" }],
  ipca: {
    accumulated12m: "4.68",
    expected12m: "4.20",
    expectedDate: "2026-11-11",
    followers: 0,
    month: "2026-10",
    monthly: "0.32",
    stale: false,
  },
  lastSuccessAt: "2026-11-12T13:10:00Z",
  selic: {
    daily: "0.05546000",
    date: "2026-11-11",
    followers: 0,
    lastChangeDate: "2026-06-18",
    stale: false,
    target: "15.00",
  },
};
const marketIndexHistory = {
  changes: [{ delta: "0.75", since: "2026-06-18", value: "14.90" }],
  followers: [{ assetId: "asset-1", name: "CDB", percent: "110" }],
  index: "CDI",
  points: [{ date: "2026-06-18", value: "14.90" }],
};

// Spec 139: the allocation of one owner and a recommendation of one block.
const investmentAllocation = {
  assets: [
    {
      assetClass: "BR_STOCK",
      assetId: "asset-1",
      currency: "BRL",
      currentInClassBp: 10000,
      effectiveScore: 5,
      idealInClassBp: 10000,
      name: "Itausa PN",
      score: null,
      ticker: "ITSA4",
      valueCents: 120000,
    },
  ],
  classes: [
    {
      assetClass: "BR_STOCK",
      currentBp: 10000,
      gapCents: 0,
      status: "ON_TARGET",
      targetBp: 10000,
      valueCents: 120000,
    },
  ],
  outsideCents: 0,
  ownerId: "user-id",
  quotes: { asOf: null, stale: false },
  referenceTotalCents: 120000,
  settings: { maxAssets: 2, minBlockCents: 50000 },
};
const investmentContribution = {
  after: [
    {
      afterBp: 10000,
      assetClass: "BR_STOCK",
      currentBp: 10000,
      targetBp: 10000,
    },
  ],
  amountCents: 100000,
  blocks: [
    {
      amountCents: 100000,
      assetClass: "BR_STOCK",
      assetId: "asset-1",
      kind: "ASSET",
      reason: {
        assetGapCents: 100000,
        classCurrentBp: 10000,
        classTargetBp: 10000,
      },
      score: 5,
      ticker: "ITSA4",
      unitPrice: { asOf: null, currency: "BRL", value: "10.00" },
    },
  ],
  notices: [],
  quotes: { asOf: null, stale: false },
};

// Spec 165: the monthly reinvestment settings of one owner and this month's preview.
const reinvestmentSettings = {
  accountId: null,
  categoryId: null,
  enabled: false,
  owner: "USER",
  ownerId: USER_ID,
  preview: {
    amountCents: 30000,
    missingFxCount: 0,
    month: "2026-12",
    receivedCents: 28430,
  },
};

export {
  investmentAllocation,
  investmentAsset,
  investmentContribution,
  investmentDetail,
  investmentsDashboard,
  investmentsSummary,
  marketIndexes,
  marketIndexHistory,
  position,
  reinvestmentSettings,
};

// Spec 170: the review "data to answer" panel (API shape).
export const investmentReviewContext = {
  assetClass: {
    assetClass: "BR_STOCK",
    currentBp: 4310,
    gapCents: -310000,
    status: "ABOVE",
    targetBp: 4000,
  },
  concentration: {
    classBp: 1840,
    classRoomCents: 170000,
    idealInClassBp: 1500,
    maxClassBp: 2000,
    maxPortfolioBp: 1000,
    portfolioBp: 720,
    portfolioRoomCents: 690000,
  },
  price: {
    averagePriceCents: 912,
    change12mBp: 1240,
    incomes12mCents: 31200,
    resultBp: 1890,
    unitPriceCents: 1084,
    yieldOnCostBp: 410,
  },
  quotes: { asOf: "2026-12-22T13:05:00Z", stale: false },
  sector: {
    assetCount: 2,
    name: "Test banks",
    ownerSectors: ["Test banks"],
    portfolioBp: 1200,
    source: "AUTO",
  },
  topPositions: [
    {
      assetId: "asset-1",
      name: "Test Bank",
      portfolioBp: 720,
      sameSector: true,
      sector: "Test banks",
      ticker: "TEST3",
    },
  ],
};

// Spec 141: the reviews section, its summary and the history of an asset (API shape).
const reviewSnapshot = {
  costCents: 790500,
  currency: "BRL",
  currentValueCents: 790500,
  portfolioBp: 740,
  quantity: "50",
  quoteAsOf: null,
  resultBp: 310,
  score: 80,
  unitPriceCents: 15810,
};
const review = {
  byName: "Test User",
  id: "review-1",
  note: "Vacancy went up.",
  reviewedOn: "2026-06-05",
  snapshot: reviewSnapshot,
};

export const investmentReviews = {
  agenda: [{ assetId: "asset-1", nextReviewOn: "2026-11-30" }],
  capacityPerDay: 1,
  counts: { dueToday: 0, neverReviewed: 0, overdue: 1, total: 1 },
  featured: {
    asset: {
      assetClass: "BR_REIT",
      currency: "BRL",
      id: "asset-1",
      name: "Fundo Exemplo",
      ticker: "HGLG11",
    },
    daysUntilDue: -3,
    lastReview: review,
    nextReviewOn: "2026-11-30",
    now: {
      currentValueCents: 842000,
      portfolioBp: 740,
      quantity: "52",
      resultBp: 620,
      score: 80,
      unitPriceCents: 16192,
    },
    sinceLastReview: { incomesReceivedCents: 41200, operations: { BUY: 1 } },
  },
  queue: {
    overdue: [
      {
        assetClass: "BR_REIT",
        assetId: "asset-1",
        lastReviewedOn: "2026-06-05",
        name: "Fundo Exemplo",
        nextReviewOn: "2026-11-30",
        ticker: "HGLG11",
      },
    ],
    today: [],
    upcoming: [],
  },
  quotes: { asOf: null, stale: false },
  settings: { enabled: true, ownerId: "user-id", windowMonths: 6 },
};
export const investmentReviewsSummary = {
  counts: { dueToday: 0, neverReviewed: 0, overdue: 1, total: 1 },
  dueAssetIds: ["asset-1"],
  enabled: true,
  longestAgo: {
    assetId: "asset-1",
    days: 181,
    name: "Fundo",
    ticker: "HGLG11",
  },
};
export const investmentAssetReviews = {
  enabled: true,
  items: [review],
  nextCursor: null,
  nextReviewOn: "2026-11-30",
};

// Spec 142: the Fundamental matrix (API shape).
const matrixGroup = {
  archivedAt: null,
  assetCount: 2,
  classes: [{ assetClass: "BR_STOCK", isDefault: true }],
  id: "group-1",
  kind: "WEIGHTED",
  name: "Fundamental analysis",
  position: 0,
  questions: [
    {
      hint: null,
      id: "question-1",
      position: 0,
      text: "Profit in each of the last five years?",
    },
    {
      hint: null,
      id: "question-2",
      position: 1,
      text: "Net debt below three times EBITDA?",
    },
  ],
  weight: 1,
};
const matrixPerGroup = {
  answered: 2,
  blank: 0,
  groupId: "group-1",
  kind: "WEIGHTED",
  name: "Fundamental analysis",
  weight: 1,
  yes: 1,
};

export const matrixGroups = { items: [matrixGroup] };
export const matrixTemplate = {
  items: [
    {
      classes: [{ assetClass: "BR_REIT", isDefault: true }],
      key: "REIT_ELIMINATORY",
      kind: "ELIMINATORY",
      name: "REIT eliminatory",
      questions: [{ hint: null, text: "More than two years of history?" }],
      weight: null,
    },
  ],
};
export const assetAnalysis = {
  changes: [],
  evolution: [{ failed: false, reviewedOn: "2026-06-05", score: 50 }],
  groups: [
    {
      id: "group-1",
      kind: "WEIGHTED",
      linked: true,
      name: "Fundamental analysis",
      weight: 1,
    },
  ],
  latest: {
    answered: 2,
    byName: "Test User",
    failed: false,
    failingQuestions: [],
    perGroup: [matrixPerGroup],
    previousReviewedOn: null,
    reviewedOn: "2026-06-05",
    reviewId: "review-1",
    score: 50,
    total: 2,
  },
  totalReviews: 1,
};
export const assetAnalysisForm = {
  groups: [
    {
      id: "group-1",
      kind: "WEIGHTED",
      name: "Fundamental analysis",
      questions: matrixGroup.questions.map((question) => ({
        hint: question.hint,
        id: question.id,
        previousAnswer: "YES",
        text: question.text,
      })),
      weight: 1,
    },
  ],
  previous: {
    failed: false,
    perGroup: [matrixPerGroup],
    reviewedOn: "2026-06-05",
    reviewId: "review-1",
    score: 50,
  },
};
export const assetAnalysisHistory = {
  columns: [
    {
      byName: "Test User",
      failed: false,
      note: null,
      perGroup: [matrixPerGroup],
      reviewedOn: "2026-06-05",
      reviewId: "review-1",
      score: 50,
    },
  ],
  nextCursor: null,
  rows: [
    {
      cells: ["1/2"],
      groupId: "group-1",
      kind: "GROUP",
      name: "Fundamental analysis",
    },
    {
      cells: [{ answer: "YES", changed: false }],
      kind: "QUESTION",
      previousTexts: [],
      questionId: "question-1",
      text: "Profit in each of the last five years?",
    },
  ],
  totalReviews: 1,
};
