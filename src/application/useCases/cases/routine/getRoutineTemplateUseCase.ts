import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineTemplateDetail } from "@domain/entities/routine/RoutineTemplateEntities";
import Repositories from "@domain/repositories";

// Spec 184 One saved template with its tasks.
function getRoutineTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, RoutineTemplateDetail> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.getRoutineTemplate(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getRoutineTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_routine_template_use_case",
  };
}

export default getRoutineTemplateUseCase;
