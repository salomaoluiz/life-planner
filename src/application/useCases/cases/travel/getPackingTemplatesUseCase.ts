import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingTemplatesResult } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";

// Spec 156: the packing list of a trip and its packing templates.
function getPackingTemplatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  string | undefined,
  PackingTemplatesResult
> {
  return {
    execute: async (params: string | undefined) => {
      try {
        return await repositories.travelRepository.getPackingTemplates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getPackingTemplatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_packing_templates_use_case",
  };
}

export default getPackingTemplatesUseCase;
