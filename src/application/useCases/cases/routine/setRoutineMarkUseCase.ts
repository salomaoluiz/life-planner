import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError, RoutineRefused } from "@domain/entities/errors";
import { RoutineOccurrence } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { SetMarkParams } from "@domain/repositories/routine";
import { normalizeMarkInput } from "@domain/services/routine/routineInput";

// Spec 174 FR 3, 15-16: marks an occurrence done (as the user or for a member) or skipped, replacing an older mark.
function setRoutineMarkUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<SetMarkParams, RoutineOccurrence> {
  return {
    execute: async (params: SetMarkParams) => {
      try {
        const input = normalizeMarkInput(params.input);

        if (input === null) {
          throw new RoutineRefused("SKIP_REASON_TOO_LONG");
        }

        return await repositories.routineRepository.setMark({
          ...params,
          input,
        });
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.setRoutineMarkUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.set_routine_mark_use_case",
  };
}

export default setRoutineMarkUseCase;
