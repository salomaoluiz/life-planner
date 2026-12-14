import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { WeatherDestination } from "@domain/entities/travel/TripWeatherEntities";
import Repositories from "@domain/repositories";
import { SetDestinationCityParams } from "@domain/repositories/travel";

// Spec 158: the weather city chosen for a destination (never renames the destination).
function setDestinationCityUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetDestinationCityParams,
  WeatherDestination
> {
  return {
    execute: async (params: SetDestinationCityParams) => {
      try {
        return await repositories.travelRepository.setDestinationCity(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.setDestinationCityUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.set_destination_city_use_case",
  };
}

export default setDestinationCityUseCase;
