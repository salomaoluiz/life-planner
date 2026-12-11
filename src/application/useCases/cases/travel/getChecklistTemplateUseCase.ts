import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistTemplateRead } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function getChecklistTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, ChecklistTemplateRead> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getChecklistTemplate(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getChecklistTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_checklist_template_use_case",
  };
}

export default getChecklistTemplateUseCase;
