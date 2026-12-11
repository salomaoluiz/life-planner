import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistTemplate } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { SaveChecklistAsTemplateParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function saveTripChecklistAsTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SaveChecklistAsTemplateParams,
  ChecklistTemplate
> {
  return {
    execute: async (params: SaveChecklistAsTemplateParams) => {
      try {
        return await repositories.travelRepository.saveTripChecklistAsTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.saveTripChecklistAsTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.save_trip_checklist_as_template_use_case",
  };
}

export default saveTripChecklistAsTemplateUseCase;
