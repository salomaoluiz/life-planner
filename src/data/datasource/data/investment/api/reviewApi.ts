import ReviewModel from "@data/models/investment/ReviewModel";
import {
  GetInvestmentAssetReviewsParams,
  GetInvestmentReviewContextParams,
  GetInvestmentReviewsParams,
  GetInvestmentReviewsSummaryParams,
  MarkInvestmentReviewedParams,
  PostponeInvestmentReviewParams,
  SetInvestmentReviewSettingsParams,
} from "@domain/repositories/investment";
import { api } from "@infrastructure/api";

import handleInvestmentApiError from "./investmentApiError";

type Json = Record<string, unknown>;

// Spec 141 section 7: reviews of one owner and of one asset.
async function getAssetReviews(params: GetInvestmentAssetReviewsParams) {
  try {
    return ReviewModel.toAssetReviews(
      await api.get<Json>(
        `/v1/investments/assets/${params.assetId}/reviews${query({ cursor: params.cursor })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getAssetReviews",
    });
  }
}

// Spec 170 section 7: stored numbers only, the API never calls an external source for it.
async function getReviewContext(params: GetInvestmentReviewContextParams) {
  try {
    return ReviewModel.toContext(
      await api.get<Json>(
        `/v1/investments/assets/${params.assetId}/review-context${query({ today: params.today })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getReviewContext",
    });
  }
}

async function getReviews(params: GetInvestmentReviewsParams) {
  try {
    return ReviewModel.toReviews(
      await api.get<Json>(
        `/v1/investments/reviews${query({ ownerId: params.ownerId, today: params.today })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getReviews",
    });
  }
}

async function getReviewsSummary(params: GetInvestmentReviewsSummaryParams) {
  try {
    return ReviewModel.toSummary(
      await api.get<Json>(
        `/v1/investments/reviews/summary${query({ ownerId: params.ownerId, today: params.today })}`,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - getReviewsSummary",
    });
  }
}

async function markReviewed(params: MarkInvestmentReviewedParams) {
  const body = {
    answers: params.answers,
    note: params.note,
    score: params.score,
    today: params.today,
  };

  try {
    return ReviewModel.toMarkReviewed(
      await api.post<Json>(
        `/v1/investments/assets/${params.assetId}/reviews`,
        body,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - markReviewed" },
      body,
    );
  }
}

async function postponeReview(params: PostponeInvestmentReviewParams) {
  const body = { today: params.today };

  try {
    return ReviewModel.toPostpone(
      await api.post<Json>(
        `/v1/investments/assets/${params.assetId}/reviews/postpone`,
        body,
      ),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - postponeReview" },
      body,
    );
  }
}

function query(values: Record<string, string | undefined>): string {
  const pairs = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`);

  return pairs.length > 0 ? `?${pairs.join("&")}` : "";
}

async function setReviewSettings(params: SetInvestmentReviewSettingsParams) {
  const body = {
    enabled: params.enabled,
    ownerId: params.ownerId,
    today: params.today,
    windowMonths: params.windowMonths,
  };

  try {
    return ReviewModel.toSettingsResult(
      await api.put<Json>("/v1/investments/reviews/settings", body),
    );
  } catch (error) {
    return handleInvestmentApiError(
      error,
      { datasource: "InvestmentDatasource - setReviewSettings" },
      body,
    );
  }
}

async function undoPostponeReview(assetId: string) {
  try {
    const data = await api.delete<Json>(
      `/v1/investments/assets/${assetId}/reviews/postpone`,
    );

    return { nextReviewOn: (data as Json).nextReviewOn as string };
  } catch (error) {
    return handleInvestmentApiError(error, {
      datasource: "InvestmentDatasource - undoPostponeReview",
    });
  }
}

export default {
  getAssetReviews,
  getReviewContext,
  getReviews,
  getReviewsSummary,
  markReviewed,
  postponeReview,
  setReviewSettings,
  undoPostponeReview,
};
