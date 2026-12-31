import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 184 FR 20: deletes a template (routines created with it do not change).
function deleteRoutineTemplateUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.deleteRoutineTemplate(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.deleteRoutineTemplateUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_routine_template_use_case",
  };
}

export default deleteRoutineTemplateUseCase;
