import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import saveRoutineAsTemplateUseCase from "./saveRoutineAsTemplateUseCase";

const saveRoutineAsTemplate = jest.fn();
const useCase = saveRoutineAsTemplateUseCase({
  routineRepository: { saveRoutineAsTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  saveRoutineAsTemplate.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(saveRoutineAsTemplate).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  saveRoutineAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.saveRoutineAsTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  saveRoutineAsTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.save_routine_as_template_use_case");
});
