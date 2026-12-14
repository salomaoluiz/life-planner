import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripWeather } from "@domain/entities/travel/TripWeatherEntities";
import Repositories from "@domain/repositories";
import { GetTripWeatherParams } from "@domain/repositories/travel";

// Spec 158: the weather of a trip (forecast and typical climate of each day).
function getTripWeatherUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripWeatherParams, TripWeather> {
  return {
    execute: async (params: GetTripWeatherParams) => {
      try {
        return await repositories.travelRepository.getTripWeather(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripWeatherUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_weather_use_case",
  };
}

export default getTripWeatherUseCase;
