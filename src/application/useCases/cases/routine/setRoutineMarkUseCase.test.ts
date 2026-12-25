import { GenericError, RoutineRefused } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setRoutineMarkUseCase from "./setRoutineMarkUseCase";

const setMark = jest.fn();
const useCase = setRoutineMarkUseCase({
  routineRepository: { setMark },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD send a done mark as it is", async () => {
  setMark.mockResolvedValue("result");

  expect(
    await useCase.execute({
      dueDate: "2026-12-21",
      input: { doneById: "u-2", status: "DONE" },
      taskId: "t-1",
    }),
  ).toBe("result");
  expect(setMark).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    input: { doneById: "u-2", status: "DONE" },
    taskId: "t-1",
  });
});

it("SHOULD trim the skip text AND drop an empty one", async () => {
  await useCase.execute({
    dueDate: "d",
    input: {
      skipReason: "  Rain  ",
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    },
    taskId: "t",
  });
  await useCase.execute({
    dueDate: "d",
    input: { skipReason: "   ", status: "SKIPPED" },
    taskId: "t",
  });

  expect(setMark.mock.calls[0][0].input).toEqual({
    skipReason: "Rain",
    skipReasonKey: "NO_TIME",
    status: "SKIPPED",
  });
  expect(setMark.mock.calls[1][0].input).toEqual({ status: "SKIPPED" });
});

it("SHOULD refuse a text over 200 characters without calling the repository", async () => {
  await expect(
    useCase.execute({
      dueDate: "d",
      input: { skipReason: "x".repeat(201), status: "SKIPPED" },
      taskId: "t",
    }),
  ).rejects.toMatchObject({ routineCode: "SKIP_REASON_TOO_LONG" });
  expect(setMark).not.toHaveBeenCalled();
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setMark.mockRejectedValue(error);

  await expect(
    useCase.execute({
      dueDate: "d",
      input: { status: "DONE" },
      taskId: "t",
    }),
  ).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.setRoutineMarkUseCase",
  });
});

it("SHOULD add the use case to the refusal of a long text", async () => {
  const error = await useCase
    .execute({
      dueDate: "d",
      input: { skipReason: "x".repeat(201), status: "SKIPPED" },
      taskId: "t",
    })
    .catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(RoutineRefused);
  expect((error as RoutineRefused).context).toMatchObject({
    useCase: "routine.setRoutineMarkUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setMark.mockRejectedValue(error);

  await expect(
    useCase.execute({ dueDate: "d", input: { status: "DONE" }, taskId: "t" }),
  ).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.set_routine_mark_use_case");
});

it("SHOULD pass the consumption of a done mark through (spec 186)", async () => {
  setMark.mockResolvedValue("result");

  await useCase.execute({
    dueDate: "d",
    input: {
      consumption: [
        { itemId: "i-1", quantity: 0.15 },
        { itemId: "i-2", skip: true },
      ],
      status: "DONE",
    },
    taskId: "t",
  });

  expect(setMark.mock.calls.at(-1)[0].input).toEqual({
    consumption: [
      { itemId: "i-1", quantity: 0.15 },
      { itemId: "i-2", skip: true },
    ],
    status: "DONE",
  });
});
