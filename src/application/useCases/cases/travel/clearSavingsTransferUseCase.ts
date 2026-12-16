import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 161 FR 15: unlinks the monthly transfer of the goal (the series stays in Finances).
function clearSavingsTransferUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.clearSavingsTransfer(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.clearSavingsTransferUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.clear_savings_transfer_use_case",
  };
}

export default clearSavingsTransferUseCase;
