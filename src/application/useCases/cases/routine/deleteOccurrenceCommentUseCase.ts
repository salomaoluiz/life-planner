import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 190: deletes a comment (author only).
function deleteOccurrenceCommentUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.routineRepository.deleteOccurrenceComment(
          params,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "routine.deleteOccurrenceCommentUseCase",
          });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "routine.delete_occurrence_comment_use_case",
  };
}

export default deleteOccurrenceCommentUseCase;
