import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type DeleteFinancingEventUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["deleteEvent"]
>[0];

// Spec 167: FR 23: undoes a balance adjustment or a term change.
function deleteFinancingEventUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  DeleteFinancingEventUseCaseParams,
  FinancingDetailEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.deleteEvent(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.deleteFinancingEventUseCase",
          });
        }

        throw error;
      }
    },
    uniqueName: "financial.delete_financing_event_use_case",
  };
}

export default deleteFinancingEventUseCase;
