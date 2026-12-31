import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineTemplateUseCase from "./getRoutineTemplateUseCase";

const getRoutineTemplate = jest.fn();
const useCase = getRoutineTemplateUseCase({
  routineRepository: { getRoutineTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineTemplate.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(getRoutineTemplate).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_template_use_case");
});
