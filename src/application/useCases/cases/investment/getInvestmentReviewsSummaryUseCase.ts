import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentReviewsSummary } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { GetInvestmentReviewsSummaryParams } from "@domain/repositories/investment";

// Spec 141: counts and due assets of the selected owners (overview card, asset list chip).
function getInvestmentReviewsSummaryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentReviewsSummaryParams,
  InvestmentReviewsSummary
> {
  return {
    execute: async (params: GetInvestmentReviewsSummaryParams) => {
      try {
        return await repositories.investmentRepository.getReviewsSummary(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentReviewsSummaryUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_reviews_summary_use_case",
  };
}

export default getInvestmentReviewsSummaryUseCase;
