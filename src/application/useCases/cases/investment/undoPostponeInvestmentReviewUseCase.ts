import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 141: restores the date before the last postpone (10 minutes).
function undoPostponeInvestmentReviewUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, { nextReviewOn: string }> {
  return {
    execute: async (assetId: string) => {
      try {
        return await repositories.investmentRepository.undoPostponeReview(
          assetId,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "investment.undoPostponeInvestmentReviewUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "investment.undo_postpone_review_use_case",
  };
}

export default undoPostponeInvestmentReviewUseCase;
