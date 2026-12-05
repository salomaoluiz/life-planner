import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import Repositories from "@domain/repositories";
import { SaveTripBudgetParams } from "@domain/repositories/travel";

// Spec 146 FR 14: replaces the whole budget of a trip.
function saveTripBudgetUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SaveTripBudgetParams, TripBudgetResult> {
  return {
    execute: async (params: SaveTripBudgetParams) => {
      try {
        return await repositories.travelRepository.saveTripBudget(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.saveTripBudgetUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.save_trip_budget_use_case",
  };
}

export default saveTripBudgetUseCase;
