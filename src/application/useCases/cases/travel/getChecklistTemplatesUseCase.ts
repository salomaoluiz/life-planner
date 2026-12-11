import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistTemplatesResult } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function getChecklistTemplatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  string | undefined,
  ChecklistTemplatesResult
> {
  return {
    execute: async (params: string | undefined) => {
      try {
        return await repositories.travelRepository.getChecklistTemplates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getChecklistTemplatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_checklist_templates_use_case",
  };
}

export default getChecklistTemplatesUseCase;
