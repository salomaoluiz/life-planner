import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistItem } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function setChecklistItemDoneUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, ChecklistItem> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.setChecklistItemDone(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setChecklistItemDoneUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_checklist_item_done_use_case",
  };
}

export default setChecklistItemDoneUseCase;
