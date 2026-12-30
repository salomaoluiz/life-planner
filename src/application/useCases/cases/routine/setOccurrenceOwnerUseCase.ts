import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTurnOverride } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { SetOccurrenceOwnerParams } from "@domain/repositories/routine";

// Spec 177 FR 15: change the owner of one occurrence (also the undo of an accepted request).
function setOccurrenceOwnerUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetOccurrenceOwnerParams,
  null | RoutineTurnOverride
> {
  return {
    execute: async (params: SetOccurrenceOwnerParams) => {
      try {
        return await repositories.routineRepository.setOccurrenceOwner(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.setOccurrenceOwnerUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.set_occurrence_owner_use_case",
  };
}

export default setOccurrenceOwnerUseCase;
