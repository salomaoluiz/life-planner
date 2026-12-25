import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  CreateRoutineRoomInput,
  RoutineRoom,
} from "@domain/entities/routine/RoutineRoomEntities";
import Repositories from "@domain/repositories";

// Spec 185 FR 3: creates a room (name 1-40, color, icon).
function createRoutineRoomUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<CreateRoutineRoomInput, RoutineRoom> {
  return {
    execute: async (params: CreateRoutineRoomInput) => {
      try {
        return await repositories.routineRepository.createRoutineRoom(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.createRoutineRoomUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_routine_room_use_case",
  };
}

export default createRoutineRoomUseCase;
