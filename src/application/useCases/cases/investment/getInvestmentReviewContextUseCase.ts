import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { InvestmentReviewContext } from "@domain/entities/investment/ReviewEntities";
import Repositories from "@domain/repositories";
import { GetInvestmentReviewContextParams } from "@domain/repositories/investment";

// Spec 170: the "data to answer" panel of the review (stored numbers, no external call).
function getInvestmentReviewContextUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInvestmentReviewContextParams,
  InvestmentReviewContext
> {
  return {
    execute: async (params: GetInvestmentReviewContextParams) => {
      try {
        return await repositories.investmentRepository.getReviewContext(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.getInvestmentReviewContextUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.get_review_context_use_case",
  };
}

export default getInvestmentReviewContextUseCase;
