import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface GetInboxCountUseCaseParams {
  ownerIds: string[];
}

// Spec 165: count for the Home group and the menu badge.
function getInboxCountUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetInboxCountUseCaseParams, number> {
  return {
    execute: async (params) => {
      try {
        return await repositories.financialRepository.inbox.getCount(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getInboxCountUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_inbox_count_use_case",
  };
}

export default getInboxCountUseCase;
