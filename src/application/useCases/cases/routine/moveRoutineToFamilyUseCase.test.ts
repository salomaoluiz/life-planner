import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import moveRoutineToFamilyUseCase from "./moveRoutineToFamilyUseCase";

const updateRoutine = jest.fn();
const useCase = moveRoutineToFamilyUseCase({
  routineRepository: { updateRoutine },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateRoutine.mockResolvedValue("result");

  expect(await useCase.execute({ familyId: "f", id: "x" })).toBe("result");
  expect(updateRoutine).toHaveBeenCalledTimes(1);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutine.mockRejectedValue(error);

  await expect(useCase.execute({ familyId: "f", id: "x" })).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.moveRoutineToFamilyUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutine.mockRejectedValue(error);

  await expect(useCase.execute({ familyId: "f", id: "x" })).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.move_routine_to_family_use_case");
});

it("SHOULD hand back the links the move cleared (spec 186)", async () => {
  const cleared = [{ itemName: "Dog food", taskId: "t-1", taskName: "Feed" }];
  updateRoutine.mockResolvedValue({
    roomsCleared: 0,
    stockLinksCleared: cleared,
  });

  await expect(useCase.execute({ familyId: "f", id: "x" })).resolves.toEqual({
    roomsCleared: 0,
    stockLinksCleared: cleared,
  });
});
