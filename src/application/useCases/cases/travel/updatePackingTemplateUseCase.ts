import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingTemplate } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { UpdatePackingTemplateParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function updatePackingTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdatePackingTemplateParams,
  PackingTemplate
> {
  return {
    execute: async (params: UpdatePackingTemplateParams) => {
      try {
        return await repositories.travelRepository.updatePackingTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updatePackingTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_packing_template_use_case",
  };
}

export default updatePackingTemplateUseCase;
