import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface DiscardInboxItemUseCaseParams {
  id: string;
}

// Spec 165 FR 8/9: an open item becomes discarded (409 INBOX_ITEM_NOT_OPEN when it is no longer open).
function discardInboxItemUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  DiscardInboxItemUseCaseParams,
  InboxItemDTO
> {
  return {
    execute: async (params) => {
      try {
        const item = await repositories.financialRepository.inbox.discardItem(
          params.id,
        );

        return InboxItemDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.discardInboxItemUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.discard_inbox_item_use_case",
  };
}

export default discardInboxItemUseCase;
