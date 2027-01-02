import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineOccurrenceComment } from "@domain/entities/routine/RoutineCommentEntities";
import Repositories from "@domain/repositories";
import { CreateCommentParams } from "@domain/repositories/routine";

// Spec 190: writes a comment on an occurrence.
function createOccurrenceCommentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateCommentParams,
  RoutineOccurrenceComment
> {
  return {
    execute: async (params: CreateCommentParams) => {
      try {
        return await repositories.routineRepository.createOccurrenceComment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.createOccurrenceCommentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.create_occurrence_comment_use_case",
  };
}

export default createOccurrenceCommentUseCase;
