import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { StockGroupSuggestion } from "@domain/entities/stock/StockBrandEntity";
import Repositories from "@domain/repositories";

export type GetStockGroupSuggestionsUseCaseParams = { ownerId: string };

function getStockGroupSuggestionsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetStockGroupSuggestionsUseCaseParams,
  StockGroupSuggestion[]
> {
  return {
    execute: async (params: GetStockGroupSuggestionsUseCaseParams) => {
      try {
        const groups =
          await repositories.stockRepository.getStockGroupSuggestions(
            params.ownerId,
          );

        return groups;
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "getStockGroupSuggestionsUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.get_stock_group_suggestions_use_case",
  };
}

export default getStockGroupSuggestionsUseCase;
