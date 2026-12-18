import FinancialInboxItemEntity, {
  FinancialInboxListEntity,
} from "@domain/entities/financial/FinancialInboxItemEntity";

// Spec 165 FR 1-9: the "To record" inbox. Never cached on the device (React Query holds the response).
export type FinancialInboxRepository = {
  discardItem(id: string): Promise<FinancialInboxItemEntity>;
  getCount(params: GetFinancialInboxCountRepositoryParams): Promise<number>;
  getItems(
    params: GetFinancialInboxItemsRepositoryParams,
  ): Promise<FinancialInboxListEntity>;
  restoreItem(id: string): Promise<FinancialInboxItemEntity>;
};

interface GetFinancialInboxCountRepositoryParams {
  ownerIds: string[];
}

interface GetFinancialInboxItemsRepositoryParams {
  ownerIds: string[];
}

export type {
  GetFinancialInboxCountRepositoryParams,
  GetFinancialInboxItemsRepositoryParams,
};
