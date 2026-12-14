import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingTemplateRead } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";

// Spec 156: the packing list of a trip and its packing templates.
function getPackingTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, PackingTemplateRead> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getPackingTemplate(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getPackingTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_packing_template_use_case",
  };
}

export default getPackingTemplateUseCase;
