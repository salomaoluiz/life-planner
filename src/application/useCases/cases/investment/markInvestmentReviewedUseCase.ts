import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentMarkReviewedResult } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { MarkInvestmentReviewedParams } from "@domain/repositories/investment";

// Spec 141: stores a review of an asset and draws its next date.
function markInvestmentReviewedUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  MarkInvestmentReviewedParams,
  InvestmentMarkReviewedResult
> {
  return {
    execute: async (params: MarkInvestmentReviewedParams) => {
      try {
        return await repositories.investmentRepository.markReviewed(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.markInvestmentReviewedUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.mark_reviewed_use_case",
  };
}

export default markInvestmentReviewedUseCase;
