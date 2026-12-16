import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 162 FR 18: deletes the plan (and its alert) of the trip.
function deleteCurrencyPlanUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteCurrencyPlan(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteCurrencyPlanUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_currency_plan_use_case",
  };
}

export default deleteCurrencyPlanUseCase;
