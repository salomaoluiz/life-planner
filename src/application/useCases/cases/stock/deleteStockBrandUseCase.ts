import StockDTO from "@application/dto/stock/StockDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type DeleteStockBrandUseCaseParams = {
  brandId: string;
  itemId: string;
  ownerId: string;
};

function deleteStockBrandUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DeleteStockBrandUseCaseParams, StockDTO> {
  return {
    execute: async (params: DeleteStockBrandUseCaseParams) => {
      try {
        const item =
          await repositories.stockRepository.deleteStockBrand(params);

        return StockDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "deleteStockBrandUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.delete_stock_brand_use_case",
  };
}

export default deleteStockBrandUseCase;
