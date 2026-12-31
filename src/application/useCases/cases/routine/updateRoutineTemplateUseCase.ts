import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTemplateItem } from "@domain/entities/routine/RoutineTemplateEntities";
import Repositories from "@domain/repositories";
import { UpdateRoutineTemplateParams } from "@domain/repositories/routine";

// Spec 184 FR 20: rename and describe a template.
function updateRoutineTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateRoutineTemplateParams,
  RoutineTemplateItem
> {
  return {
    execute: async (params: UpdateRoutineTemplateParams) => {
      try {
        return await repositories.routineRepository.updateRoutineTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.updateRoutineTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_routine_template_use_case",
  };
}

export default updateRoutineTemplateUseCase;
