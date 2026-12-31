import { GenericError, RoutineRefused } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createRoutineTaskUseCase from "./createRoutineTaskUseCase";

const createRoutineTask = jest.fn();
const useCase = createRoutineTaskUseCase({
  routineRepository: { createRoutineTask },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createRoutineTask.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(createRoutineTask).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createRoutineTaskUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createRoutineTask.mockRejectedValue(error);

  await expect(useCase.execute({ id: "x" } as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.create_routine_task_use_case");
});

it("SHOULD normalize the rotation before the repository call (spec 175)", async () => {
  createRoutineTask.mockResolvedValue("result");

  await useCase.execute({
    assigneeIds: [],
    id: "x",
    rotation: {
      memberIds: [" u-1", "u-2 "],
      startMemberId: "u-1",
      unit: "WEEK",
    },
  } as never);

  expect(createRoutineTask).toHaveBeenCalledWith(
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
  expect(createRoutineTask).not.toHaveBeenCalled();
});

it("SHOULD pass the stock mode AND links through (spec 186)", async () => {
  createRoutineTask.mockResolvedValue("result");

  await useCase.execute({
    id: "x",
    stockItems: [{ itemId: "i-1", quantity: 0.2 }],
    stockMode: "ASK",
  } as never);

  expect(createRoutineTask).toHaveBeenCalledWith(
    expect.objectContaining({
      stockItems: [{ itemId: "i-1", quantity: 0.2 }],
      stockMode: "ASK",
    }),
  );
});
