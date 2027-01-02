import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineOccurrenceComment } from "@domain/entities/routine/RoutineCommentEntities";
import Repositories from "@domain/repositories";
import { WriteCommentParams } from "@domain/repositories/routine";

// Spec 190: edits a comment (author only).
function updateOccurrenceCommentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  WriteCommentParams,
  RoutineOccurrenceComment
> {
  return {
    execute: async (params: WriteCommentParams) => {
      try {
        return await repositories.routineRepository.updateOccurrenceComment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.updateOccurrenceCommentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.update_occurrence_comment_use_case",
  };
}

export default updateOccurrenceCommentUseCase;
