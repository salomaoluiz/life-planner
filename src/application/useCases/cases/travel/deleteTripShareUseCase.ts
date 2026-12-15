import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { DeleteTripShareParams } from "@domain/repositories/travel";

// Spec 159: a target goes back to "without split".
function deleteTripShareUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DeleteTripShareParams, void> {
  return {
    execute: async (params: DeleteTripShareParams) => {
      try {
        return await repositories.travelRepository.deleteTripShare(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteTripShareUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_trip_share_use_case",
  };
}

export default deleteTripShareUseCase;
