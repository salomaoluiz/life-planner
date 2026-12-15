import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripSplit } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { SetSplitSettingsParams } from "@domain/repositories/travel";

// Spec 159: turns the split on or off and sets the default rule.
function setSplitSettingsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetSplitSettingsParams, TripSplit> {
  return {
    execute: async (params: SetSplitSettingsParams) => {
      try {
        return await repositories.travelRepository.setSplitSettings(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setSplitSettingsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_split_settings_use_case",
  };
}

export default setSplitSettingsUseCase;
