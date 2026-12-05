import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FxRate } from "@domain/entities/travel/TripExpenseEntities";
import Repositories from "@domain/repositories";
import { GetFxRateParams } from "@domain/repositories/travel";

// Spec 145 FR 12: the rate of the day for the local-currency entry (stored, AwesomeAPI or PTAX).
function getFxRateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetFxRateParams, FxRate> {
  return {
    execute: async (params: GetFxRateParams) => {
      try {
        return await repositories.travelRepository.getFxRate(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getFxRateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_fx_rate_use_case",
  };
}

export default getFxRateUseCase;
