import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineRoom } from "@domain/entities/routine/RoutineRoomEntities";
import Repositories from "@domain/repositories";
import { UpdateRoutineRoomParams } from "@domain/repositories/routine";

// Spec 185 FR 3: renames a room or changes its color or icon.
function updateRoutineRoomUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateRoutineRoomParams, RoutineRoom> {
  return {
    execute: async (params: UpdateRoutineRoomParams) => {
      try {
        return await repositories.routineRepository.updateRoutineRoom(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.updateRoutineRoomUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_routine_room_use_case",
  };
}

export default updateRoutineRoomUseCase;
