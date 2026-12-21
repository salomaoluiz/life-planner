import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingAmortizationResultEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type AmortizeFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["amortize"]
>[0];

// Spec 167: FR 20: an extra amortization.
function amortizeFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  AmortizeFinancingUseCaseParams,
  FinancingAmortizationResultEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.amortize(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.amortizeFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.amortize_financing_use_case",
  };
}

export default amortizeFinancingUseCase;
