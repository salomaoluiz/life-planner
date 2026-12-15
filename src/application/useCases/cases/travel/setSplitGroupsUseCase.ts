import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripSplit } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { SetSplitGroupsParams } from "@domain/repositories/travel";

// Spec 159: joins or separates guests for the balance.
function setSplitGroupsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetSplitGroupsParams, TripSplit> {
  return {
    execute: async (params: SetSplitGroupsParams) => {
      try {
        return await repositories.travelRepository.setSplitGroups(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setSplitGroupsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_split_groups_use_case",
  };
}

export default setSplitGroupsUseCase;
