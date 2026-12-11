import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 155: the preparation checklist of a trip and its templates.
function deleteChecklistItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteChecklistItem(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteChecklistItemUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_checklist_item_use_case",
  };
}

export default deleteChecklistItemUseCase;
