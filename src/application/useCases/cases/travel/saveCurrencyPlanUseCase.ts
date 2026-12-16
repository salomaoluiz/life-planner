import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";
import Repositories from "@domain/repositories";
import { SaveCurrencyPlanParams } from "@domain/repositories/travel";

// Spec 162 FR 16, 17: sets the plan (amount to take) and the optional rate alert.
function saveCurrencyPlanUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SaveCurrencyPlanParams, CurrencyView> {
  return {
    execute: async (params: SaveCurrencyPlanParams) => {
      try {
        return await repositories.travelRepository.saveCurrencyPlan(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.saveCurrencyPlanUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.save_currency_plan_use_case",
  };
}

export default saveCurrencyPlanUseCase;
