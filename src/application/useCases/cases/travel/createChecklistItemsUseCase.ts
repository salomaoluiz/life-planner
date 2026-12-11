import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistItem } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { CreateChecklistItemsParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function createChecklistItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateChecklistItemsParams,
  { items: ChecklistItem[] }
> {
  return {
    execute: async (params: CreateChecklistItemsParams) => {
      try {
        return await repositories.travelRepository.createChecklistItems(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createChecklistItemsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_checklist_items_use_case",
  };
}

export default createChecklistItemsUseCase;
