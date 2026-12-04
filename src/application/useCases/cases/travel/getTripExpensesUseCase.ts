import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { TripExpensesPage } from "@domain/entities/travel/TripExpenseEntities";
import Repositories from "@domain/repositories";
import { GetTripExpensesParams } from "@domain/repositories/travel";

// Spec 144 rule 16: one page of the expenses of a trip with the totals per currency.
function getTripExpensesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetTripExpensesParams, TripExpensesPage> {
  return {
    execute: async (params: GetTripExpensesParams) => {
      try {
        return await repositories.travelRepository.getTripExpenses(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getTripExpensesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_trip_expenses_use_case",
  };
}

export default getTripExpensesUseCase;
