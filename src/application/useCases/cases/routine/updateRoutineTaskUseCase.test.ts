import { GenericError, RoutineRefused } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineTaskUseCase from "./updateRoutineTaskUseCase";

const updateRoutineTask = jest.fn();
const useCase = updateRoutineTaskUseCase({
  routineRepository: { updateRoutineTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateRoutineTask.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(updateRoutineTask).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_task_use_case");
});

it("SHOULD normalize the rotation before the repository call (spec 175)", async () => {
  updateRoutineTask.mockResolvedValue("result");

  await useCase.execute({
    assigneeIds: [],
    id: "x",
    rotation: {
      memberIds: [" u-1", "u-2 "],
      startMemberId: "u-1",
      unit: "WEEK",
    },
  } as never);

  expect(updateRoutineTask).toHaveBeenCalledWith(
    expect.objectContaining({
      rotation: { memberIds: ["u-1", "u-2"], unit: "WEEK" },
    }),
  );
});

it("SHOULD refuse a rotation with assignees locally AND not call the repository", async () => {
  await expect(
    useCase.execute({
      assigneeIds: ["u-1"],
      id: "x",
      rotation: { memberIds: ["u-1", "u-2"], unit: "WEEK" },
    } as never),
  ).rejects.toBeInstanceOf(RoutineRefused);
  expect(updateRoutineTask).not.toHaveBeenCalled();
});

it("SHOULD pass `[]` through so the links are cleared (spec 186)", async () => {
  updateRoutineTask.mockResolvedValue("result");

  await useCase.execute({ id: "x", stockItems: [] } as never);

  expect(updateRoutineTask).toHaveBeenCalledWith(
    expect.objectContaining({ stockItems: [] }),
  );
});
