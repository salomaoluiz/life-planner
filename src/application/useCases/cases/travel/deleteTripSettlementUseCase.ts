import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 160: deletes a settlement (its Finances row goes or is released with it).
function deleteTripSettlementUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteTripSettlement(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteTripSettlementUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_trip_settlement_use_case",
  };
}

export default deleteTripSettlementUseCase;
