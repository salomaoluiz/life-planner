import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import {
  ReorderRoutineRoomsInput,
  RoutineRoom,
} from "@domain/entities/routine/RoutineRoomEntities";
import Repositories from "@domain/repositories";

// Spec 185 FR 4: every room of the owner exactly once, in the new order.
function reorderRoutineRoomsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<ReorderRoutineRoomsInput, RoutineRoom[]> {
  return {
    execute: async (params: ReorderRoutineRoomsInput) => {
      try {
        return await repositories.routineRepository.reorderRoutineRooms(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.reorderRoutineRoomsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.reorder_routine_rooms_use_case",
  };
}

export default reorderRoutineRoomsUseCase;
