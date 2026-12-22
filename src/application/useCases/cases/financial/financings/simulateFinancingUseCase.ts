import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingSimulationEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type SimulateFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["simulate"]
>[0];

// Spec 167: FR 24: what an extra amortization would do.
function simulateFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SimulateFinancingUseCaseParams,
  FinancingSimulationEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.simulate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.simulateFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.simulate_financing_use_case",
  };
}

export default simulateFinancingUseCase;
