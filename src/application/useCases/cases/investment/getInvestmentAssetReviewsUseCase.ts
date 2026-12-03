import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentAssetReviews } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { GetInvestmentAssetReviewsParams } from "@domain/repositories/investment";

// Spec 141: one page of the review history of an asset.
function getInvestmentAssetReviewsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentAssetReviewsParams,
  InvestmentAssetReviews
> {
  return {
    execute: async (params: GetInvestmentAssetReviewsParams) => {
      try {
        return await repositories.investmentRepository.getAssetReviews(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentAssetReviewsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_asset_reviews_use_case",
  };
}

export default getInvestmentAssetReviewsUseCase;
