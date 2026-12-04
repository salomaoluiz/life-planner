import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { LinkTripRowsParams } from "@domain/repositories/travel";

// Spec 144 rule 13: links the chosen groups in one request; resolves with the rows linked.
function linkTripRowsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<LinkTripRowsParams, number> {
  return {
    execute: async (params: LinkTripRowsParams) => {
      try {
        return await repositories.travelRepository.linkTripRows(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.linkTripRowsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.link_trip_rows_use_case",
  };
}

export default linkTripRowsUseCase;
