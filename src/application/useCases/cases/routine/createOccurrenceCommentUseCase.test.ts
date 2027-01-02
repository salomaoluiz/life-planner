import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createOccurrenceCommentUseCase from "./createOccurrenceCommentUseCase";

const createOccurrenceComment = jest.fn();
const useCase = createOccurrenceCommentUseCase({
  routineRepository: { createOccurrenceComment },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", id: "c-1", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  createOccurrenceComment.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(createOccurrenceComment).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createOccurrenceComment.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createOccurrenceCommentUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createOccurrenceComment.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.create_occurrence_comment_use_case");
});
