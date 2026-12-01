import StockDTO from "@application/dto/stock/StockDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type UpdateStockBrandUseCaseParams = {
  addBarcodes?: string[];
  archived?: boolean;
  brandId: string;
  description?: null | string;
  estimatedUnitPriceCents?: null | number;
  itemId: string;
  name?: string;
  notes?: null | string;
  ownerId: string;
  removeBarcodes?: string[];
};

function updateStockBrandUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateStockBrandUseCaseParams, StockDTO> {
  return {
    execute: async (params: UpdateStockBrandUseCaseParams) => {
      try {
        const item =
          await repositories.stockRepository.updateStockBrand(params);

        return StockDTO.fromEntity(item);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "updateStockBrandUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.update_stock_brand_use_case",
  };
}

export default updateStockBrandUseCase;
