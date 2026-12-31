import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteRoutineTemplateUseCase from "./deleteRoutineTemplateUseCase";

const deleteRoutineTemplate = jest.fn();
const useCase = deleteRoutineTemplateUseCase({
  routineRepository: { deleteRoutineTemplate },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  deleteRoutineTemplate.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(deleteRoutineTemplate).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.deleteRoutineTemplateUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteRoutineTemplate.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.delete_routine_template_use_case");
});
