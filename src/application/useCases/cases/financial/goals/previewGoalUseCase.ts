import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GoalPreviewEntity } from "@domain/entities/financial/GoalEntity";
import Repositories from "@domain/repositories";

export type PreviewGoalUseCaseParams = Parameters<
  Repositories["financialRepository"]["goal"]["preview"]
>[0];

// Spec 168 FR 27: the plan preview of the form.
function previewGoalUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  PreviewGoalUseCaseParams,
  GoalPreviewEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.goal.preview(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.previewGoalUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.preview_goal_use_case",
  };
}

export default previewGoalUseCase;
