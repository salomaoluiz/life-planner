import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentPostponeResult } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { PostponeInvestmentReviewParams } from "@domain/repositories/investment";

// Spec 141: postpones the next review of an asset by 7 days.
function postponeInvestmentReviewUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  PostponeInvestmentReviewParams,
  InvestmentPostponeResult
> {
  return {
    execute: async (params: PostponeInvestmentReviewParams) => {
      try {
        return await repositories.investmentRepository.postponeReview(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.postponeInvestmentReviewUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.postpone_review_use_case",
  };
}

export default postponeInvestmentReviewUseCase;
