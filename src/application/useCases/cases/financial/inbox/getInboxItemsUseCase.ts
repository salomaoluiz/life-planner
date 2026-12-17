import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface GetInboxItemsUseCaseParams {
  ownerIds: string[];
}

// Spec 165 FR 3: the open items of the selected owners, ordered by date then creation.
function getInboxItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetInboxItemsUseCaseParams, InboxListDTO> {
  return {
    execute: async (params) => {
      try {
        const list =
          await repositories.financialRepository.inbox.getItems(params);

        return InboxListDTO.fromEntity(list);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getInboxItemsUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_inbox_items_use_case",
  };
}

export default getInboxItemsUseCase;
