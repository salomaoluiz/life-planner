import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 163: remembers the IOF % of the invoice check.
function setClosingPreferenceUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<number, void> {
  return {
    execute: async (params: number) => {
      try {
        return await repositories.travelRepository.setClosingPreference(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setClosingPreferenceUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_closing_preference_use_case",
  };
}

export default setClosingPreferenceUseCase;
