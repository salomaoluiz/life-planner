import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingDetailEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type ChangeFinancingTermUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["changeTerm"]
>[0];

// Spec 167: FR 22: changes the remaining installments by hand.
function changeFinancingTermUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  ChangeFinancingTermUseCaseParams,
  FinancingDetailEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.changeTerm(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.changeFinancingTermUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.change_financing_term_use_case",
  };
}

export default changeFinancingTermUseCase;
