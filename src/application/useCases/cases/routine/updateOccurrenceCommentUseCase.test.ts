import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateOccurrenceCommentUseCase from "./updateOccurrenceCommentUseCase";

const updateOccurrenceComment = jest.fn();
const useCase = updateOccurrenceCommentUseCase({
  routineRepository: { updateOccurrenceComment },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", id: "c-1", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  updateOccurrenceComment.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(updateOccurrenceComment).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateOccurrenceComment.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateOccurrenceCommentUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateOccurrenceComment.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_occurrence_comment_use_case");
});
