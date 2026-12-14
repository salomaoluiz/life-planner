import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { PackingApplyResult } from "@domain/entities/travel/TripPackingEntities";
import Repositories from "@domain/repositories";
import { ApplyPackingTemplatesParams } from "@domain/repositories/travel";

// Spec 156: the packing list of a trip and its packing templates.
function applyPackingTemplatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  ApplyPackingTemplatesParams,
  PackingApplyResult
> {
  return {
    execute: async (params: ApplyPackingTemplatesParams) => {
      try {
        return await repositories.travelRepository.applyPackingTemplates(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.applyPackingTemplatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.apply_packing_templates_use_case",
  };
}

export default applyPackingTemplatesUseCase;
