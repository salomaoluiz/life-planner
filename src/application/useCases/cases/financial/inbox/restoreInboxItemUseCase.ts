import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface RestoreInboxItemUseCaseParams {
  id: string;
}

// Spec 165 FR 8: Undo of a discard; only a discarded item comes back (409 INBOX_ITEM_NOT_DISCARDED otherwise).
function restoreInboxItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  RestoreInboxItemUseCaseParams,
  InboxItemDTO
> {
  return {
    execute: async (params) => {
      try {
        const item = await repositories.financialRepository.inbox.restoreItem(
          params.id,
        );

        return InboxItemDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.restoreInboxItemUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.restore_inbox_item_use_case",
  };
}

export default restoreInboxItemUseCase;
