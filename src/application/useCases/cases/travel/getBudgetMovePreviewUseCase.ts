import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import {
  BudgetMovePreview,
  GetBudgetMovePreviewParams,
} from "@domain/repositories/travel";

// Spec 146 FR 6 and spec 161: what a move to the family would remove (budget lines, goal sources, the transfer link).
function getBudgetMovePreviewUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetBudgetMovePreviewParams,
  BudgetMovePreview
> {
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
