import StockDTO from "@application/dto/stock/StockDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type CreateStockBrandUseCaseParams = {
  barcode?: string;
  description?: string;
  estimatedUnitPriceCents?: number;
  itemId: string;
  name: string;
  ownerId: string;
};

function createStockBrandUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateStockBrandUseCaseParams, StockDTO> {
  return {
    execute: async (params: CreateStockBrandUseCaseParams) => {
      try {
        const item =
          await repositories.stockRepository.createStockBrand(params);

        return StockDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "createStockBrandUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.create_stock_brand_use_case",
  };
}

export default createStockBrandUseCase;
