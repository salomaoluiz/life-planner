import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CityCandidates } from "@domain/entities/travel/TripWeatherEntities";
import Repositories from "@domain/repositories";
import { GetCityCandidatesParams } from "@domain/repositories/travel";

// Spec 158: the cities of the destination's country that can be used for its weather.
function getCityCandidatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetCityCandidatesParams, CityCandidates> {
  return {
    execute: async (params: GetCityCandidatesParams) => {
      try {
        return await repositories.travelRepository.getCityCandidates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getCityCandidatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_city_candidates_use_case",
  };
}

export default getCityCandidatesUseCase;
