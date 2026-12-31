import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import Repositories from "@domain/repositories";
import { UpdateRoutineResult } from "@domain/repositories/routine";

export interface MoveRoutineParams {
  familyId: string;
  id: string;
  // Spec 185 FR 24: the language of the rooms seeded for the family (the API falls back to en-US).
  locale?: string;
}

// Spec 173 FR 19: moves a personal routine to a family (alone in the body).
function moveRoutineToFamilyUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<MoveRoutineParams, UpdateRoutineResult> {
  return {
    execute: async (params: MoveRoutineParams) => {
      try {
        return await repositories.routineRepository.updateRoutine({
          id: params.id,
          ...(params.locale === undefined ? {} : { locale: params.locale }),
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
