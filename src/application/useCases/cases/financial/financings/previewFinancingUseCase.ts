import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { FinancingPreviewEntity } from "@domain/entities/financial/FinancingEntity";
import Repositories from "@domain/repositories";

export type PreviewFinancingUseCaseParams = Parameters<
  Repositories["financialRepository"]["financing"]["preview"]
>[0];

// Spec 167: FR 24: the live preview of the form.
function previewFinancingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  PreviewFinancingUseCaseParams,
  FinancingPreviewEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.financing.preview(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.previewFinancingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.preview_financing_use_case",
  };
}

export default previewFinancingUseCase;
