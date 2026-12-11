import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripHome } from "@domain/entities/travel/TripHomeEntities";
import Repositories from "@domain/repositories";
import { GetHomeTripsParams } from "@domain/repositories/travel";

// Spec 154: the trip cards of the Home in one request (the server decides moment, order and placement).
function getHomeTripsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetHomeTripsParams, TripHome> {
  return {
    execute: async (params: GetHomeTripsParams) => {
      try {
        return await repositories.travelRepository.getHomeTrips(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "home.getHomeTripsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "home.get_home_trips_use_case",
  };
}

export default getHomeTripsUseCase;
