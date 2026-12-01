import StockDTO from "@application/dto/stock/StockDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type SplitStockBrandUseCaseParams = {
  brandId: string;
  itemId: string;
  name?: string;
  ownerId: string;
};

function splitStockBrandUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SplitStockBrandUseCaseParams,
  { created: StockDTO; source: StockDTO }
> {
  return {
    execute: async (params: SplitStockBrandUseCaseParams) => {
      try {
        const result =
          await repositories.stockRepository.splitStockBrand(params);

        return {
          created: StockDTO.fromEntity(result.created),
          source: StockDTO.fromEntity(result.source),
        };
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "splitStockBrandUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.split_stock_brand_use_case",
  };
}

export default splitStockBrandUseCase;
