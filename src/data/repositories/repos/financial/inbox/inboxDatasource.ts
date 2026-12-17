import FinancialInboxItemEntity, {
  FinancialInboxListEntity,
} from "@domain/entities/financial/FinancialInboxItemEntity";
import {
  GetFinancialInboxCountRepositoryParams,
  GetFinancialInboxItemsRepositoryParams,
} from "@domain/repositories/financial";

export interface FinancialInboxDatasource {
  discardItem(id: string): Promise<FinancialInboxItemEntity>;
  getCount(params: GetFinancialInboxCountRepositoryParams): Promise<number>;
  getItems(
    params: GetFinancialInboxItemsRepositoryParams,
  ): Promise<FinancialInboxListEntity>;
  restoreItem(id: string): Promise<FinancialInboxItemEntity>;
}
