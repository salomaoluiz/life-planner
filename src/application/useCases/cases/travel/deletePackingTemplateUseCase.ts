import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 156: the packing list of a trip and its packing templates.
function deletePackingTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deletePackingTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deletePackingTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_packing_template_use_case",
  };
}

export default deletePackingTemplateUseCase;
