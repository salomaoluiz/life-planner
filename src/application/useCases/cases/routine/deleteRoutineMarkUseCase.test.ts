import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteRoutineMarkUseCase from "./deleteRoutineMarkUseCase";

const deleteMark = jest.fn();
const useCase = deleteRoutineMarkUseCase({
  routineRepository: { deleteMark },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  deleteMark.mockResolvedValue("result");

  expect(await useCase.execute({ taskId: "t-1" } as never)).toBe("result");
  expect(deleteMark).toHaveBeenCalledWith({ taskId: "t-1" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteMark.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.deleteRoutineMarkUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteMark.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toContain("routine.");
});
