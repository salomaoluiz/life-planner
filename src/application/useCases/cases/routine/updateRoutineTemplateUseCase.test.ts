import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineTemplateUseCase from "./updateRoutineTemplateUseCase";

const updateRoutineTemplate = jest.fn();
const useCase = updateRoutineTemplateUseCase({
  routineRepository: { updateRoutineTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  updateRoutineTemplate.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(updateRoutineTemplate).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_template_use_case");
});
