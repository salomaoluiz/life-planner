import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateRoutineRoomUseCase from "./updateRoutineRoomUseCase";

const updateRoutineRoom = jest.fn();
const useCase = updateRoutineRoomUseCase({
  routineRepository: { updateRoutineRoom },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  updateRoutineRoom.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(updateRoutineRoom).toHaveBeenCalledTimes(1);
  expect(updateRoutineRoom).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.updateRoutineRoomUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.update_routine_room_use_case");
});
