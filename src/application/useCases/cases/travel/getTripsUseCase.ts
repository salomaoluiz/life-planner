import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripPage } from "@domain/entities/travel/TripEntities";
import Repositories from "@domain/repositories";
import { GetTripsParams } from "@domain/repositories/travel";

// Spec 143 FR 19: one page of the trips of a group, with the counts of the groups.
function getTripsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripsParams, TripPage> {
  return {
    execute: async (params: GetTripsParams) => {
      try {
        return await repositories.travelRepository.getTrips(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trips_use_case",
  };
}

export default getTripsUseCase;
