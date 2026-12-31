import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 185 FR 3: deletes a room; its tasks keep existing with no room.
function deleteRoutineRoomUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.deleteRoutineRoom(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.deleteRoutineRoomUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_room_use_case",
  };
}

export default deleteRoutineRoomUseCase;
