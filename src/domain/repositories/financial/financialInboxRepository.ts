import FinancialInboxItemEntity, {
  FinancialInboxListEntity,
} from "@domain/entities/financial/FinancialInboxItemEntity";
import {
  FinancialInboxUpcomingEntity,
  UpcomingInboxSource,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";

// Spec 165 FR 1-9: the "To record" inbox. Never cached on the device (React Query holds the response).
export type FinancialInboxRepository = {
  discardItem(id: string): Promise<FinancialInboxItemEntity>;
  getCount(params: GetFinancialInboxCountRepositoryParams): Promise<number>;
  getItems(
    params: GetFinancialInboxItemsRepositoryParams,
  ): Promise<FinancialInboxListEntity>;
  // Spec 172: the computed items of the next months (never stored, never cached on the device).
  getUpcoming(
    params: GetFinancialInboxUpcomingRepositoryParams,
  ): Promise<FinancialInboxUpcomingEntity>;
  restoreItem(id: string): Promise<FinancialInboxItemEntity>;
};

interface GetFinancialInboxCountRepositoryParams {
  ownerIds: string[];
}

interface GetFinancialInboxItemsRepositoryParams {
  ownerIds: string[];
}

interface GetFinancialInboxUpcomingRepositoryParams {
  locale?: string;
  months?: number;
  originId?: string;
  ownerIds: string[];
  source?: UpcomingInboxSource;
}

export type {
  GetFinancialInboxCountRepositoryParams,
  GetFinancialInboxItemsRepositoryParams,
  GetFinancialInboxUpcomingRepositoryParams,
};
