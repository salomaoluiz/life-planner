import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import Repositories from "@domain/repositories";

export interface GetInboxUpcomingUseCaseParams {
  locale?: string;
  months?: number;
  originId?: string;
  ownerIds: string[];
  source?: UpcomingInboxSource;
}

// Spec 172 FR 11: the computed items of the 12 months after the current one (never stored).
function getInboxUpcomingUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetInboxUpcomingUseCaseParams,
  InboxUpcomingDTO
> {
  return {
    execute: async (params) => {
      try {
        const upcoming =
          await repositories.financialRepository.inbox.getUpcoming(params);

        return InboxUpcomingDTO.fromEntity(upcoming);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "financial.getInboxUpcomingUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "financial.get_inbox_upcoming_use_case",
  };
}

export default getInboxUpcomingUseCase;
