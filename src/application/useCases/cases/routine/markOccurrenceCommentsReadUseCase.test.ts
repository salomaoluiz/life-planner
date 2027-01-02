import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import markOccurrenceCommentsReadUseCase from "./markOccurrenceCommentsReadUseCase";

const markOccurrenceCommentsRead = jest.fn();
const useCase = markOccurrenceCommentsReadUseCase({
  routineRepository: { markOccurrenceCommentsRead },
} as unknown as Repositories);
const params = { dueDate: "2026-12-24", id: "c-1", taskId: "t-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  markOccurrenceCommentsRead.mockResolvedValue("result");

  expect(await useCase.execute(params)).toBe("result");
  expect(markOccurrenceCommentsRead).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  markOccurrenceCommentsRead.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.markOccurrenceCommentsReadUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  markOccurrenceCommentsRead.mockRejectedValue(error);

  await expect(useCase.execute(params)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.mark_occurrence_comments_read_use_case",
  );
});
