import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { ClosingGroupRows } from "@domain/entities/travel/TripClosingEntities";
import Repositories from "@domain/repositories";
import { GetClosingGroupParams } from "@domain/repositories/travel";

// Spec 163: The rows of one invoice group of the closing.
function getClosingGroupUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetClosingGroupParams, ClosingGroupRows> {
  return {
    execute: async (params: GetClosingGroupParams) => {
      try {
        return await repositories.travelRepository.getClosingGroup(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getClosingGroupUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_closing_group_use_case",
  };
}

export default getClosingGroupUseCase;
