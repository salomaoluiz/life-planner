import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import {
  AddTemplateTasksParams,
  AddTemplateTasksResult,
} from "@domain/repositories/routine";

// Spec 184 FR 16: the tasks of a template added to a routine.
function addTemplateTasksUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  AddTemplateTasksParams,
  AddTemplateTasksResult
> {
  return {
    execute: async (params: AddTemplateTasksParams) => {
      try {
        return await repositories.routineRepository.addTemplateTasks(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.addTemplateTasksUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.add_template_tasks_use_case",
  };
}

export default addTemplateTasksUseCase;
