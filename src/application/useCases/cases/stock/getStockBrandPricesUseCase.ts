import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { StockBrandPrices } from "@domain/entities/stock/StockBrandEntity";
import Repositories from "@domain/repositories";

export type GetStockBrandPricesUseCaseParams = { itemId: string };

function getStockBrandPricesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetStockBrandPricesUseCaseParams,
  StockBrandPrices[]
> {
  return {
    execute: async (params: GetStockBrandPricesUseCaseParams) => {
      try {
        const prices = await repositories.stockRepository.getStockBrandPrices(
          params.itemId,
        );

        return prices;
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "getStockBrandPricesUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.get_stock_brand_prices_use_case",
  };
}

export default getStockBrandPricesUseCase;
