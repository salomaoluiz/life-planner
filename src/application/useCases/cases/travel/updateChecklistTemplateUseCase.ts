import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistTemplate } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { UpdateChecklistTemplateParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function updateChecklistTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateChecklistTemplateParams,
  ChecklistTemplate
> {
  return {
    execute: async (params: UpdateChecklistTemplateParams) => {
      try {
        return await repositories.travelRepository.updateChecklistTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.updateChecklistTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_checklist_template_use_case",
  };
}

export default updateChecklistTemplateUseCase;
