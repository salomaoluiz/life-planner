import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 146 FR 14: removes the budget of a trip (its expenses stay).
function deleteTripBudgetUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteTripBudget(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteTripBudgetUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_trip_budget_use_case",
  };
}

export default deleteTripBudgetUseCase;
