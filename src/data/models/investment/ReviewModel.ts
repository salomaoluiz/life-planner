import MatrixModel from "@data/models/investment/MatrixModel";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  InvestmentAssetReviews,
  InvestmentMarkReviewedResult,
  InvestmentPostponeResult,
  InvestmentReview,
  InvestmentReviewContext,
  InvestmentReviewCounts,
  InvestmentReviewQueueItem,
  InvestmentReviews,
  InvestmentReviewSettings,
  InvestmentReviewSettingsResult,
  InvestmentReviewsSummary,
} from "@domain/entities/investment/ReviewEntities";

type Json = Record<string, unknown>;

// The API shape is the model; only the nullable numbers are normalized.
class ReviewModel {
  static toAssetReviews(data: Json): InvestmentAssetReviews {
    return {
      enabled: data.enabled === true,
      items: ((data.items as Json[]) ?? []).map((item) =>
        ReviewModel.toReview(item),
      ),
      nextCursor: nullableString(data.nextCursor),
      nextReviewOn: nullableString(data.nextReviewOn),
    };
  }

  // Spec 170 section 7: the panel numbers; every nullable stays null (no limit, no target, no history).
  static toContext(data: Json): InvestmentReviewContext {
    const quotes = (data.quotes as Json) ?? {};
    const concentration = (data.concentration as Json) ?? {};
    const sector = (data.sector as Json) ?? {};
    const assetClass = (data.assetClass as Json) ?? {};
    const price = (data.price as Json) ?? {};

    return {
      assetClass: {
        assetClass: assetClass.assetClass as InvestmentAssetClass,
        currentBp: nullableNumber(assetClass.currentBp),
        gapCents: nullableNumber(assetClass.gapCents),
        status:
          (assetClass.status as InvestmentReviewContext["assetClass"]["status"]) ??
          "NO_TARGET",
        targetBp: nullableNumber(assetClass.targetBp),
      },
      concentration: {
        classBp: nullableNumber(concentration.classBp),
        classRoomCents: nullableNumber(concentration.classRoomCents),
        idealInClassBp: nullableNumber(concentration.idealInClassBp),
        maxClassBp: nullableNumber(concentration.maxClassBp),
        maxPortfolioBp: nullableNumber(concentration.maxPortfolioBp),
        portfolioBp: nullableNumber(concentration.portfolioBp),
        portfolioRoomCents: nullableNumber(concentration.portfolioRoomCents),
      },
      price: {
        averagePriceCents: nullableNumber(price.averagePriceCents),
        change12mBp: nullableNumber(price.change12mBp),
        incomes12mCents: nullableNumber(price.incomes12mCents),
        resultBp: nullableNumber(price.resultBp),
        unitPriceCents: nullableNumber(price.unitPriceCents),
        yieldOnCostBp: nullableNumber(price.yieldOnCostBp),
      },
      quotes: {
        asOf: nullableString(quotes.asOf),
        stale: quotes.stale === true,
      },
      sector: {
        assetCount: Number(sector.assetCount ?? 0),
        name: nullableString(sector.name),
        ownerSectors: ((sector.ownerSectors as string[]) ?? []).map(String),
        portfolioBp: Number(sector.portfolioBp ?? 0),
        source:
          (sector.source as InvestmentReviewContext["sector"]["source"]) ??
          null,
      },
      topPositions: ((data.topPositions as Json[]) ?? []).map((item) => ({
        assetId: item.assetId as string,
        name: item.name as string,
        portfolioBp: Number(item.portfolioBp),
        sameSector: item.sameSector === true,
        sector: nullableString(item.sector),
        ticker: nullableString(item.ticker),
      })),
    };
  }

  static toCounts(data: Json): InvestmentReviewCounts {
    return {
      dueToday: Number(data.dueToday),
      neverReviewed: Number(data.neverReviewed),
      overdue: Number(data.overdue),
      total: Number(data.total),
    };
  }

  static toMarkReviewed(data: Json): InvestmentMarkReviewedResult {
    return {
      matrix: MatrixModel.toMatrixResult(data.matrix as Json | null),
      nextReviewOn: data.nextReviewOn as string,
      review: ReviewModel.toReview(data.review as Json),
    };
  }

  static toPostpone(data: Json): InvestmentPostponeResult {
    return {
      nextReviewOn: data.nextReviewOn as string,
      undoUntil: data.undoUntil as string,
    };
  }

  static toQueueItem(data: Json): InvestmentReviewQueueItem {
    return {
      assetClass: data.assetClass as InvestmentAssetClass,
      assetId: data.assetId as string,
      lastReviewedOn: nullableString(data.lastReviewedOn),
      name: data.name as string,
      nextReviewOn: data.nextReviewOn as string,
      ticker: nullableString(data.ticker),
    };
  }

  static toReview(data: Json): InvestmentReview {
    const snapshot = data.snapshot as Json;

    return {
      byName: data.byName as string,
      id: data.id as string,
      matrix: MatrixModel.toReviewTag(data.matrix as Json | null),
      note: nullableString(data.note),
      reviewedOn: data.reviewedOn as string,
      snapshot: {
        costCents: Number(snapshot.costCents),
        currency: snapshot.currency as string,
        currentValueCents: Number(snapshot.currentValueCents),
        portfolioBp: nullableNumber(snapshot.portfolioBp),
        quantity: nullableString(snapshot.quantity),
        quoteAsOf: nullableString(snapshot.quoteAsOf),
        resultBp: nullableNumber(snapshot.resultBp),
        score: nullableNumber(snapshot.score),
        unitPriceCents: nullableNumber(snapshot.unitPriceCents),
      },
    };
  }

  static toReviews(data: Json): InvestmentReviews {
    const featured = data.featured as Json | null;
    const queue = data.queue as Record<string, Json[]>;
    const quotes = data.quotes as Json;

    return {
      agenda: ((data.agenda as Json[]) ?? []).map((item) => ({
        assetId: item.assetId as string,
        nextReviewOn: item.nextReviewOn as string,
      })),
      capacityPerDay: Number(data.capacityPerDay),
      counts: ReviewModel.toCounts(data.counts as Json),
      featured: featured ? ReviewModel.toFeatured(featured) : null,
      queue: {
        overdue: (queue.overdue ?? []).map((item) =>
          ReviewModel.toQueueItem(item),
        ),
        today: (queue.today ?? []).map((item) => ReviewModel.toQueueItem(item)),
        upcoming: (queue.upcoming ?? []).map((item) =>
          ReviewModel.toQueueItem(item),
        ),
      },
      quotes: {
        asOf: nullableString(quotes.asOf),
        stale: quotes.stale === true,
      },
      settings: ReviewModel.toSettings(data.settings as Json),
    };
  }

  static toSettings(data: Json): InvestmentReviewSettings {
    return {
      enabled: data.enabled === true,
      ownerId: data.ownerId as string,
      windowMonths: Number(data.windowMonths),
    };
  }

  static toSettingsResult(data: Json): InvestmentReviewSettingsResult {
    return {
      counts: ReviewModel.toCounts(data.counts as Json),
      settings: ReviewModel.toSettings(data.settings as Json),
    };
  }

  static toSummary(data: Json): InvestmentReviewsSummary {
    const longest = data.longestAgo as Json | null;

    return {
      counts: ReviewModel.toCounts(data.counts as Json),
      dueAssetIds: (data.dueAssetIds as string[]) ?? [],
      enabled: data.enabled === true,
      longestAgo: longest
        ? {
            assetId: longest.assetId as string,
            days: Number(longest.days),
            name: longest.name as string,
            ticker: nullableString(longest.ticker),
          }
        : null,
    };
  }

  private static toFeatured(
    data: Json,
  ): NonNullable<InvestmentReviews["featured"]> {
    const asset = data.asset as Json;
    const now = data.now as Json;
    const since = data.sinceLastReview as Json | null;

    return {
      asset: {
        assetClass: asset.assetClass as InvestmentAssetClass,
        currency: asset.currency as string,
        id: asset.id as string,
        name: asset.name as string,
        ticker: nullableString(asset.ticker),
      },
      daysUntilDue: Number(data.daysUntilDue),
      lastReview: data.lastReview
        ? ReviewModel.toReview(data.lastReview as Json)
        : null,
      nextReviewOn: data.nextReviewOn as string,
      now: {
        currentValueCents: Number(now.currentValueCents),
        portfolioBp: nullableNumber(now.portfolioBp),
        quantity: nullableString(now.quantity),
        resultBp: nullableNumber(now.resultBp),
        score: nullableNumber(now.score),
        unitPriceCents: nullableNumber(now.unitPriceCents),
      },
      sinceLastReview: since
        ? {
            incomesReceivedCents: Number(since.incomesReceivedCents),
            operations: (since.operations as Record<string, number>) ?? {},
          }
        : null,
    };
  }
}
function nullableNumber(value: unknown): null | number {
  return value === null || value === undefined ? null : Number(value);
}

function nullableString(value: unknown): null | string {
  return (value as null | string | undefined) ?? null;
}

export default ReviewModel;
