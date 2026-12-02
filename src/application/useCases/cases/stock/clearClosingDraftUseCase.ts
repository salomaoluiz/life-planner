import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { PurchaseRepository } from "@domain/repositories/stock";

export type ClearClosingDraftUseCaseParams = Parameters<
  PurchaseRepository["clearClosingDraft"]
>[0];

// Spec 138 FR 15: "Recomeçar fechamento" deletes the saved draft.
function clearClosingDraftUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ClearClosingDraftUseCaseParams, void> {
  return {
    execute: async (params: ClearClosingDraftUseCaseParams) => {
      try {
        return await repositories.stockRepository.clearClosingDraft(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "clearClosingDraftUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.clear_closing_draft_use_case",
  };
}

export default clearClosingDraftUseCase;
