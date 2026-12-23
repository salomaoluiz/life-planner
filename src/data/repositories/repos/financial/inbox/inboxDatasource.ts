import FinancialInboxItemEntity, {
  FinancialInboxListEntity,
} from "@domain/entities/financial/FinancialInboxItemEntity";
import { FinancialInboxUpcomingEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import {
  GetFinancialInboxCountRepositoryParams,
  GetFinancialInboxItemsRepositoryParams,
  GetFinancialInboxUpcomingRepositoryParams,
} from "@domain/repositories/financial";

export interface FinancialInboxDatasource {
  discardItem(id: string): Promise<FinancialInboxItemEntity>;
  getCount(params: GetFinancialInboxCountRepositoryParams): Promise<number>;
  getItems(
    params: GetFinancialInboxItemsRepositoryParams,
  ): Promise<FinancialInboxListEntity>;
  getUpcoming(
    params: GetFinancialInboxUpcomingRepositoryParams,
  ): Promise<FinancialInboxUpcomingEntity>;
  restoreItem(id: string): Promise<FinancialInboxItemEntity>;
}
