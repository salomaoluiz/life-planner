import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { RoutineCommentThread } from "@domain/entities/routine/RoutineCommentEntities";
import Repositories from "@domain/repositories";
import { CommentOccurrenceParams } from "@domain/repositories/routine";

// Spec 190: the conversation of an occurrence.
function getOccurrenceCommentsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CommentOccurrenceParams,
  RoutineCommentThread
> {
  return {
    execute: async (params: CommentOccurrenceParams) => {
      try {
        return await repositories.routineRepository.getOccurrenceComments(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "routine.getOccurrenceCommentsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.get_occurrence_comments_use_case",
  };
}

export default getOccurrenceCommentsUseCase;
