import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistItem } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";
import { UpdateChecklistItemParams } from "@domain/repositories/travel";

// Spec 155: the preparation checklist of a trip and its templates.
function updateChecklistItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateChecklistItemParams, ChecklistItem> {
  return {
    execute: async (params: UpdateChecklistItemParams) => {
      try {
        return await repositories.travelRepository.updateChecklistItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateChecklistItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_checklist_item_use_case",
  };
}

export default updateChecklistItemUseCase;
