import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export type DismissStockGroupUseCaseParams = { key: string; ownerId: string };

function dismissStockGroupUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DismissStockGroupUseCaseParams, void> {
  return {
    execute: async (params: DismissStockGroupUseCaseParams) => {
      try {
        await repositories.stockRepository.dismissStockGroup(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "dismissStockGroupUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "stock.dismiss_stock_group_use_case",
  };
}

export default dismissStockGroupUseCase;
