import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistTemplate } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { CreateChecklistTemplateParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function createChecklistTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateChecklistTemplateParams,
  ChecklistTemplate
> {
  return {
    execute: async (params: CreateChecklistTemplateParams) => {
      try {
        return await repositories.travelRepository.createChecklistTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.createChecklistTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_checklist_template_use_case",
  };
}

export default createChecklistTemplateUseCase;
