import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { GetGuestSuggestionsParams } from "@domain/repositories/travel";

// Spec 143 FR 17: guest names used in other trips of the same owner.
function getTripGuestSuggestionsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetGuestSuggestionsParams, string[]> {
  return {
    execute: async (params: GetGuestSuggestionsParams) => {
      try {
        return await repositories.travelRepository.getGuestSuggestions(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "travel.getTripGuestSuggestionsUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_guest_suggestions_use_case",
  };
}

export default getTripGuestSuggestionsUseCase;
