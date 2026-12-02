import StockDTO from "@application/dto/stock/StockDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type MergeStockItemsUseCaseParams = {
  idealQuantity?: null | number;
  minQuantity?: null | number;
  name?: string;
  ownerId: string;
  sourceItemIds: string[];
  targetItemId: string;
};

function mergeStockItemsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<MergeStockItemsUseCaseParams, StockDTO> {
  return {
    execute: async (params: MergeStockItemsUseCaseParams) => {
      try {
        const item = await repositories.stockRepository.mergeStockItems(params);

        return StockDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "mergeStockItemsUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.merge_stock_items_use_case",
  };
}

export default mergeStockItemsUseCase;
