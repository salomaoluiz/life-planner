import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import Repositories from "@domain/repositories";
import { GetTripBudgetParams } from "@domain/repositories/travel";

// Spec 146: the budget of a trip with spent and planned per line.
function getTripBudgetUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripBudgetParams, TripBudgetResult> {
  return {
    execute: async (params: GetTripBudgetParams) => {
      try {
        return await repositories.travelRepository.getTripBudget(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripBudgetUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_budget_use_case",
  };
}

export default getTripBudgetUseCase;
