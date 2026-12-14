import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingTemplate } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { SavePackingAsTemplateParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function saveTripPackingAsTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SavePackingAsTemplateParams,
  PackingTemplate
> {
  return {
    execute: async (params: SavePackingAsTemplateParams) => {
      try {
        return await repositories.travelRepository.saveTripPackingAsTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.saveTripPackingAsTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.save_trip_packing_as_template_use_case",
  };
}

export default saveTripPackingAsTemplateUseCase;
