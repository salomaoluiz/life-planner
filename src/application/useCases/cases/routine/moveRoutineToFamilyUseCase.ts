import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import Repositories from "@domain/repositories";

export interface MoveRoutineParams {
  familyId: string;
  id: string;
}

// Spec 173 FR 19: moves a personal routine to a family (alone in the body).
function moveRoutineToFamilyUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<MoveRoutineParams, RoutineSummary> {
  return {
    execute: async (params: MoveRoutineParams) => {
      try {
        return await repositories.routineRepository.updateRoutine({
          id: params.id,
          ownerId: params.familyId,
          ownerType: OwnerType.FAMILY,
        });
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.moveRoutineToFamilyUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.move_routine_to_family_use_case",
  };
}

export default moveRoutineToFamilyUseCase;
