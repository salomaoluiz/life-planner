import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTemplateItem } from "@domain/entities/routine/RoutineTemplateEntities";
import Repositories from "@domain/repositories";
import { SaveRoutineAsTemplateParams } from "@domain/repositories/routine";

// Spec 184 FR 17-18: a routine saved as a template (new or replace).
function saveRoutineAsTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SaveRoutineAsTemplateParams,
  RoutineTemplateItem
> {
  return {
    execute: async (params: SaveRoutineAsTemplateParams) => {
      try {
        return await repositories.routineRepository.saveRoutineAsTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.saveRoutineAsTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.save_routine_as_template_use_case",
  };
}

export default saveRoutineAsTemplateUseCase;
