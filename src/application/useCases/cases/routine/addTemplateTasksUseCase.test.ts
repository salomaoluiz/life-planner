import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import addTemplateTasksUseCase from "./addTemplateTasksUseCase";

const addTemplateTasks = jest.fn();
const useCase = addTemplateTasksUseCase({
  routineRepository: { addTemplateTasks },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  addTemplateTasks.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(addTemplateTasks).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  addTemplateTasks.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.addTemplateTasksUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  addTemplateTasks.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.add_template_tasks_use_case");
});
