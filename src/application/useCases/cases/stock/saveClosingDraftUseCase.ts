import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { PurchaseRepository } from "@domain/repositories/stock";

export type SaveClosingDraftUseCaseParams = Parameters<
  PurchaseRepository["saveClosingDraft"]
>[0];

// Spec 138 FR 11: saves the closing draft on the server (debounced by the wizard).
function saveClosingDraftUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SaveClosingDraftUseCaseParams, void> {
  return {
    execute: async (params: SaveClosingDraftUseCaseParams) => {
      try {
        return await repositories.stockRepository.saveClosingDraft(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "saveClosingDraftUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.save_closing_draft_use_case",
  };
}

export default saveClosingDraftUseCase;
