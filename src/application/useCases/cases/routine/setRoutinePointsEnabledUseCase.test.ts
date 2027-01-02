import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setRoutinePointsEnabledUseCase from "./setRoutinePointsEnabledUseCase";

const setPointsEnabled = jest.fn();
const useCase = setRoutinePointsEnabledUseCase({
  routineRepository: { setPointsEnabled },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  setPointsEnabled.mockResolvedValue("result");

  expect(await useCase.execute("params" as never)).toBe("result");
  expect(setPointsEnabled).toHaveBeenCalledWith("params");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setPointsEnabled.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.setRoutinePointsEnabledUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setPointsEnabled.mockRejectedValue(error);

  await expect(useCase.execute("params" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe(
    "routine.set_routine_points_enabled_use_case",
  );
});
