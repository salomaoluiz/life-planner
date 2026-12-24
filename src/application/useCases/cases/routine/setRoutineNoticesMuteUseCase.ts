import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineNotices } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { SetRoutineNoticesMuteParams } from "@domain/repositories/routine";

// Spec 180 FR 17: mute or unmute the notices of one routine for the viewer.
function setRoutineNoticesMuteUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SetRoutineNoticesMuteParams,
  RoutineNotices
> {
  return {
    execute: async (params: SetRoutineNoticesMuteParams) => {
      try {
        return await repositories.routineRepository.setRoutineNoticesMute(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.setRoutineNoticesMuteUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.set_routine_notices_mute_use_case",
  };
}

export default setRoutineNoticesMuteUseCase;
