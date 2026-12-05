import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { GetBudgetMovePreviewParams } from "@domain/repositories/travel";

// Spec 146 FR 6: how many budget lines a move to the family would remove.
function getBudgetMovePreviewUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetBudgetMovePreviewParams, number> {
  return {
    execute: async (params: GetBudgetMovePreviewParams) => {
      try {
        return await repositories.travelRepository.getBudgetMovePreview(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getBudgetMovePreviewUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_budget_move_preview_use_case",
  };
}

export default getBudgetMovePreviewUseCase;
