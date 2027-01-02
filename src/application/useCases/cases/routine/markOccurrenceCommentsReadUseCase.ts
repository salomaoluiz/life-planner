import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { MarkCommentsReadParams } from "@domain/repositories/routine";

// Spec 190: the viewer opened the conversation.
function markOccurrenceCommentsReadUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<MarkCommentsReadParams, void> {
  return {
    execute: async (params: MarkCommentsReadParams) => {
      try {
        return await repositories.routineRepository.markOccurrenceCommentsRead(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.markOccurrenceCommentsReadUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.mark_occurrence_comments_read_use_case",
  };
}

export default markOccurrenceCommentsReadUseCase;
