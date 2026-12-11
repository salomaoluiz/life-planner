import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ChecklistItem } from "@domain/entities/travel/TripChecklistEntities";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function clearChecklistItemDoneUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, ChecklistItem> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.clearChecklistItemDone(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.clearChecklistItemDoneUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.clear_checklist_item_done_use_case",
  };
}

export default clearChecklistItemDoneUseCase;
