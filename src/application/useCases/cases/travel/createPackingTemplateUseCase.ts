import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingTemplate } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { CreatePackingTemplateParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function createPackingTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreatePackingTemplateParams,
  PackingTemplate
> {
  return {
    execute: async (params: CreatePackingTemplateParams) => {
      try {
        return await repositories.travelRepository.createPackingTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createPackingTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_packing_template_use_case",
  };
}

export default createPackingTemplateUseCase;
