import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineTemplatesUseCase from "./getRoutineTemplatesUseCase";

const getRoutineTemplates = jest.fn();
const useCase = getRoutineTemplatesUseCase({
  routineRepository: { getRoutineTemplates },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineTemplates.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(getRoutineTemplates).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineTemplates.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineTemplatesUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineTemplates.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_templates_use_case");
});
