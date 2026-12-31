import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import Repositories from "@domain/repositories";
import { CreateRoutineFromTemplateParams } from "@domain/repositories/routine";

// Spec 184 FR 13: the routine and its ticked tasks in one transaction.
function createRoutineFromTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateRoutineFromTemplateParams,
  { item: RoutineSummary; taskCount: number }
> {
  return {
    execute: async (params: CreateRoutineFromTemplateParams) => {
      try {
        return await repositories.routineRepository.createRoutineFromTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.createRoutineFromTemplateUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_routine_from_template_use_case",
  };
}

export default createRoutineFromTemplateUseCase;
