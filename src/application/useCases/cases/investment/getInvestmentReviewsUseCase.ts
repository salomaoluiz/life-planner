import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentReviews } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { GetInvestmentReviewsParams } from "@domain/repositories/investment";

// Spec 141: the Reviews section of one owner (money data: never cached here).
function getInvestmentReviewsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentReviewsParams,
  InvestmentReviews
> {
  return {
    execute: async (params: GetInvestmentReviewsParams) => {
      try {
        return await repositories.investmentRepository.getReviews(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentReviewsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_reviews_use_case",
  };
}

export default getInvestmentReviewsUseCase;
