import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { DeleteMarkParams } from "@domain/repositories/routine";

// Spec 174 FR 17: undo, idempotent (the API answers 204 also when there is no mark).
function deleteRoutineMarkUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<DeleteMarkParams, void> {
  return {
    execute: async (params: DeleteMarkParams) => {
      try {
        return await repositories.routineRepository.deleteMark(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.deleteRoutineMarkUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_mark_use_case",
  };
}

export default deleteRoutineMarkUseCase;
