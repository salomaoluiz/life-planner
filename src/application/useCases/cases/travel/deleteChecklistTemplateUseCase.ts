import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function deleteChecklistTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteChecklistTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.deleteChecklistTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_checklist_template_use_case",
  };
}

export default deleteChecklistTemplateUseCase;
