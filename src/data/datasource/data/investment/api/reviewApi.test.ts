import { ApiBusinessError } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import investmentApi from "./index";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const snapshot = {
  costCents: 100000,
  currency: "BRL",
  currentValueCents: 105300,
  portfolioBp: 740,
  quantity: "52",
  quoteAsOf: null,
  resultBp: 530,
  score: 80,
  unitPriceCents: 1053,
};
const review = {
  byName: "Test User",
  id: "r-1",
  note: "ok",
  reviewedOn: "2026-06-05",
  snapshot,
};
const counts = { dueToday: 1, neverReviewed: 0, overdue: 2, total: 24 };
const item = {
  assetClass: "BR_REIT",
  assetId: "a-1",
  lastReviewedOn: "2026-06-05",
  name: "Fundo Exemplo",
  nextReviewOn: "2026-11-30",
  ticker: "HGLG11",
};
const reviews = {
  agenda: [{ assetId: "a-1", nextReviewOn: "2026-11-30" }],
  capacityPerDay: 1,
  counts,
  featured: {
    asset: { ...item, currency: "BRL", id: "a-1" },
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
  queue: { overdue: [item], today: [], upcoming: [] },
  quotes: { asOf: "2026-12-03T18:05:00Z", stale: false },
  settings: { enabled: true, ownerId: "o-1", windowMonths: 6 },
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("reviewApi", () => {
  it("SHOULD read the section of one owner AND map the featured asset", async () => {
    (api.get as jest.Mock).mockResolvedValue(reviews);

    const result = await investmentApi.getReviews({
      ownerId: "o-1",
      today: "2026-12-03",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/reviews?ownerId=o-1&today=2026-12-03",
    );
    expect(result.featured).toMatchObject({
      daysUntilDue: -3,
      lastReview: { byName: "Test User" },
      now: { currentValueCents: 842000 },
      sinceLastReview: { operations: { BUY: 1 } },
    });
    expect(result.queue.overdue[0]).toMatchObject({ ticker: "HGLG11" });
    expect(result.settings.windowMonths).toBe(6);
  });

  it("SHOULD map a disabled section without featured asset", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      ...reviews,
      featured: null,
      quotes: { asOf: null, stale: true },
    });

    const result = await investmentApi.getReviews({ ownerId: "o-1" });

    expect(api.get).toHaveBeenCalledWith("/v1/investments/reviews?ownerId=o-1");
    expect(result.featured).toBeNull();
    expect(result.quotes).toEqual({ asOf: null, stale: true });
  });

  it("SHOULD read the summary with an optional owner", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      counts,
      dueAssetIds: ["a-1"],
      enabled: true,
      longestAgo: { assetId: "a-1", days: 181, name: "Fundo", ticker: null },
    });

    const result = await investmentApi.getReviewsSummary({});

    expect(api.get).toHaveBeenCalledWith("/v1/investments/reviews/summary");
    expect(result.longestAgo).toMatchObject({ days: 181, ticker: null });
    expect(result.dueAssetIds).toEqual(["a-1"]);
  });

  it("SHOULD read the history of an asset with a cursor", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      enabled: true,
      items: [review],
      nextCursor: "c2",
      nextReviewOn: "2026-12-10",
    });

    const result = await investmentApi.getAssetReviews({
      assetId: "a-1",
      cursor: "c 1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/assets/a-1/reviews?cursor=c%201",
    );
    expect(result).toMatchObject({
      nextCursor: "c2",
      nextReviewOn: "2026-12-10",
    });
    expect(result.items[0]?.snapshot.quoteAsOf).toBeNull();
  });

  it("SHOULD read the review context of an asset (spec 170) with its empty states", async () => {
    (api.get as jest.Mock).mockResolvedValue({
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
        change12mBp: null,
        incomes12mCents: 31200,
        resultBp: 1890,
        unitPriceCents: 1084,
        yieldOnCostBp: 410,
      },
      quotes: { asOf: "2026-12-22T13:05:00Z", stale: false },
      sector: {
        assetCount: 3,
        name: null,
        ownerSectors: ["Banks"],
        portfolioBp: 0,
        source: null,
      },
      topPositions: [
        {
          assetId: "a-1",
          name: "Test Bank",
          portfolioBp: 720,
          sameSector: false,
          sector: null,
          ticker: "TEST3",
        },
      ],
    });

    const result = await investmentApi.getReviewContext({
      assetId: "a-1",
      today: "2026-12-22",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/assets/a-1/review-context?today=2026-12-22",
    );
    expect(result.concentration).toMatchObject({
      maxPortfolioBp: 1000,
      portfolioRoomCents: 690000,
    });
    expect(result.price.change12mBp).toBeNull();
    expect(result.sector).toMatchObject({ name: null, source: null });
    expect(result.topPositions[0]).toMatchObject({
      sameSector: false,
      ticker: "TEST3",
    });

    (api.get as jest.Mock).mockResolvedValue({});
    const empty = await investmentApi.getReviewContext({ assetId: "a-2" });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/investments/assets/a-2/review-context",
    );
    expect(empty).toMatchObject({
      assetClass: { status: "NO_TARGET", targetBp: null },
      concentration: { maxPortfolioBp: null },
      quotes: { asOf: null, stale: false },
      sector: { assetCount: 0, ownerSectors: [], source: null },
      topPositions: [],
    });
  });

  it("SHOULD write reviews, postpone, undo AND the settings", async () => {
    (api.post as jest.Mock)
      .mockResolvedValueOnce({ nextReviewOn: "2027-05-14", review })
      .mockResolvedValueOnce({
        nextReviewOn: "2026-12-11",
        undoUntil: "2026-12-03T15:10:00Z",
      });
    (api.delete as jest.Mock).mockResolvedValue({ nextReviewOn: "2026-11-30" });
    (api.put as jest.Mock).mockResolvedValue({
      counts,
      settings: { enabled: true, ownerId: "o-1", windowMonths: 3 },
    });

    const marked = await investmentApi.markReviewed({
      assetId: "a-1",
      note: "ok",
      score: 80,
    });
    const postponed = await investmentApi.postponeReview({ assetId: "a-1" });
    const undone = await investmentApi.undoPostponeReview("a-1");
    const settings = await investmentApi.setReviewSettings({
      enabled: true,
      ownerId: "o-1",
      windowMonths: 3,
    });

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/v1/investments/assets/a-1/reviews",
      { note: "ok", score: 80, today: undefined },
    );
    expect(marked.nextReviewOn).toBe("2027-05-14");
    expect(postponed.undoUntil).toBe("2026-12-03T15:10:00Z");
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/investments/assets/a-1/reviews/postpone",
    );
    expect(undone).toEqual({ nextReviewOn: "2026-11-30" });
    expect(settings.settings.windowMonths).toBe(3);
  });

  it("SHOULD wrap failures", async () => {
    (api.get as jest.Mock).mockRejectedValue(new Error("boom"));
    (api.post as jest.Mock).mockRejectedValue(new Error("boom"));
    (api.put as jest.Mock).mockRejectedValue(new Error("boom"));
    (api.delete as jest.Mock).mockRejectedValue(new Error("boom"));

    await expect(
      investmentApi.getReviews({ ownerId: "o" }),
    ).rejects.toBeDefined();
    await expect(investmentApi.getReviewsSummary({})).rejects.toBeDefined();
    await expect(
      investmentApi.getReviewContext({ assetId: "a" }),
    ).rejects.toBeDefined();
    await expect(
      investmentApi.getAssetReviews({ assetId: "a" }),
    ).rejects.toBeDefined();
    await expect(
      investmentApi.markReviewed({ assetId: "a" }),
    ).rejects.toBeDefined();
    await expect(
      investmentApi.postponeReview({ assetId: "a" }),
    ).rejects.toBeDefined();
    await expect(investmentApi.undoPostponeReview("a")).rejects.toBeDefined();
    await expect(
      investmentApi.setReviewSettings({
        enabled: false,
        ownerId: "o",
        windowMonths: 6,
      }),
    ).rejects.toBeDefined();
  });

  it("SHOULD turn the 422 of blank answers into MatrixAnswersIncomplete with the missing ids (spec 170)", async () => {
    (api.post as jest.Mock).mockRejectedValue(
      new ApiBusinessError(
        "incomplete",
        422,
        {},
        {
          code: "MATRIX_ANSWERS_INCOMPLETE",
          details: { missing: ["q-1", "q-4"] },
        },
      ),
    );

    await expect(
      investmentApi.markReviewed({ answers: [], assetId: "a-1" }),
    ).rejects.toMatchObject({
      missing: ["q-1", "q-4"],
      name: "MatrixAnswersIncomplete",
    });

    (api.post as jest.Mock).mockRejectedValue(
      new ApiBusinessError(
        "incomplete",
        422,
        {},
        {
          code: "MATRIX_ANSWERS_INCOMPLETE",
        },
      ),
    );

    await expect(
      investmentApi.markReviewed({ assetId: "a-1" }),
    ).rejects.toMatchObject({ missing: [] });
  });
});
