import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createRoutineFromTemplateUseCase from "./createRoutineFromTemplateUseCase";

const createRoutineFromTemplate = jest.fn();
const useCase = createRoutineFromTemplateUseCase({
  routineRepository: { createRoutineFromTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  createRoutineFromTemplate.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(createRoutineFromTemplate).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createRoutineFromTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createRoutineFromTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createRoutineFromTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.create_routine_from_template_use_case",
  );
});
