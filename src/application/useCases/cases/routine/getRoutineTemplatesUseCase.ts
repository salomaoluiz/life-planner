import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTemplates } from "@domain/entities/routine/RoutineTemplateEntities";
import Repositories from "@domain/repositories";
import { GetRoutineTemplatesParams } from "@domain/repositories/routine";

// Spec 184 The ready-made routines and the saved templates.
function getRoutineTemplatesUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetRoutineTemplatesParams,
  RoutineTemplates
> {
  return {
    execute: async (params: GetRoutineTemplatesParams) => {
      try {
        return await repositories.routineRepository.getRoutineTemplates(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineTemplatesUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_templates_use_case",
  };
}

export default getRoutineTemplatesUseCase;
