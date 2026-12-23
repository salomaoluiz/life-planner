import {
  InvestmentReview,
  InvestmentReviewContext,
  InvestmentReviews,
  InvestmentReviewsSummary,
} from "@domain/entities/investment/ReviewEntities";

function makeReview(
  overrides: Partial<InvestmentReview> = {},
): InvestmentReview {
  return {
    byName: "Test User",
    id: "review-1",
    matrix: null,
    note: "Vacancy went up.",
    reviewedOn: "2026-06-05",
    snapshot: {
      costCents: 790500,
      currency: "BRL",
      currentValueCents: 790500,
      portfolioBp: 740,
      quantity: "50",
      quoteAsOf: null,
      resultBp: 310,
      score: 80,
      unitPriceCents: 15810,
    },
    ...overrides,
  };
}

// Spec 170: the numbers of the "data to answer" panel (fake tickers and sectors).
function makeReviewContext(
  overrides: Partial<InvestmentReviewContext> = {},
): InvestmentReviewContext {
  return {
    assetClass: {
      assetClass: "BR_STOCK" as never,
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
      assetCount: 3,
      name: "Test banks",
      ownerSectors: ["Test banks", "Test energy"],
      portfolioBp: 2150,
      source: "AUTO",
    },
    topPositions: [
      {
        assetId: "asset-1",
        name: "Test Bank One",
        portfolioBp: 720,
        sameSector: true,
        sector: "Test banks",
        ticker: "TEST3",
      },
      {
        assetId: "asset-9",
        name: "Test Energy",
        portfolioBp: 610,
        sameSector: false,
        sector: "Test energy",
        ticker: "TEST4",
      },
    ],
    ...overrides,
  };
}

function makeReviews(
  overrides: Partial<InvestmentReviews> = {},
): InvestmentReviews {
  return {
    agenda: [
      { assetId: "asset-1", nextReviewOn: "2026-11-30" },
      { assetId: "asset-2", nextReviewOn: "2027-03-04" },
    ],
    capacityPerDay: 1,
    counts: { dueToday: 0, neverReviewed: 0, overdue: 1, total: 2 },
    featured: {
      asset: {
        assetClass: "BR_REIT" as never,
        currency: "BRL",
        id: "asset-1",
        name: "Fundo Exemplo",
        ticker: "HGLG11",
      },
      daysUntilDue: -3,
      lastReview: makeReview(),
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
          assetClass: "BR_REIT" as never,
          assetId: "asset-1",
          lastReviewedOn: "2026-06-05",
          name: "Fundo Exemplo",
          nextReviewOn: "2026-11-30",
          ticker: "HGLG11",
        },
      ],
      today: [],
      upcoming: [
        {
          assetClass: "BR_STOCK" as never,
          assetId: "asset-2",
          lastReviewedOn: null,
          name: "Itausa",
          nextReviewOn: "2027-03-04",
          ticker: null,
        },
      ],
    },
    quotes: { asOf: null, stale: false },
    settings: { enabled: true, ownerId: "user-id", windowMonths: 6 },
    ...overrides,
  };
}

function makeSummary(
  overrides: Partial<InvestmentReviewsSummary> = {},
): InvestmentReviewsSummary {
  return {
    counts: { dueToday: 1, neverReviewed: 0, overdue: 2, total: 24 },
    dueAssetIds: ["asset-1"],
    enabled: true,
    longestAgo: {
      assetId: "asset-1",
      days: 181,
      name: "Fundo",
      ticker: "HGLG11",
    },
    ...overrides,
  };
}

export { makeReview, makeReviewContext, makeReviews, makeSummary };
