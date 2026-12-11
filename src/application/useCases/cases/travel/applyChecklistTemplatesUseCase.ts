import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistApplyResult } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { ApplyChecklistTemplatesParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function applyChecklistTemplatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  ApplyChecklistTemplatesParams,
  ChecklistApplyResult
> {
  return {
    execute: async (params: ApplyChecklistTemplatesParams) => {
      try {
        return await repositories.travelRepository.applyChecklistTemplates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.applyChecklistTemplatesUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.apply_checklist_templates_use_case",
  };
}

export default applyChecklistTemplatesUseCase;
