import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineRooms } from "@domain/entities/routine/RoutineRoomEntities";
import Repositories from "@domain/repositories";
import { GetRoutineRoomsParams } from "@domain/repositories/routine";

// Spec 185 FR 2: the rooms of one owner (the first read seeds the suggestions).
function getRoutineRoomsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<GetRoutineRoomsParams, RoutineRooms> {
  return {
    execute: async (params: GetRoutineRoomsParams) => {
      try {
        return await repositories.routineRepository.getRoutineRooms(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineRoomsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_rooms_use_case",
  };
}

export default getRoutineRoomsUseCase;
