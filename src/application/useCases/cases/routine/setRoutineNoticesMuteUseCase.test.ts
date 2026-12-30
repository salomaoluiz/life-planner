import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setRoutineNoticesMuteUseCase from "./setRoutineNoticesMuteUseCase";

const setRoutineNoticesMute = jest.fn();
const useCase = setRoutineNoticesMuteUseCase({
  routineRepository: { setRoutineNoticesMute },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository AND return its result", async () => {
  setRoutineNoticesMute.mockResolvedValue("result");

  expect(await useCase.execute({ muted: true, routineId: "r-1" })).toBe(
    "result",
  );
  expect(setRoutineNoticesMute).toHaveBeenCalledWith({
    muted: true,
    routineId: "r-1",
  });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setRoutineNoticesMute.mockRejectedValue(error);

  await expect(useCase.execute({ muted: true, routineId: "r-1" })).rejects.toBe(
    error,
  );
  expect(error.context).toMatchObject({
    useCase: "routine.setRoutineNoticesMuteUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setRoutineNoticesMute.mockRejectedValue(error);

  await expect(useCase.execute({ muted: true, routineId: "r-1" })).rejects.toBe(
    error,
  );
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.set_routine_notices_mute_use_case");
});
