import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  RoutineOccurrence,
  SkipBatchInput,
} from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";

// Spec 179 FR 14: skip several dates of one task at once (all or nothing).
function skipTaskMarksBatchUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SkipBatchInput, RoutineOccurrence[]> {
  return {
    execute: async (params: SkipBatchInput) => {
      try {
        return await repositories.routineRepository.skipTaskMarksBatch(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.skipTaskMarksBatchUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.skip_task_marks_batch_use_case",
  };
}

export default skipTaskMarksBatchUseCase;
