import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteRoutineRoomUseCase from "./deleteRoutineRoomUseCase";

const deleteRoutineRoom = jest.fn();
const useCase = deleteRoutineRoomUseCase({
  routineRepository: { deleteRoutineRoom },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  deleteRoutineRoom.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(deleteRoutineRoom).toHaveBeenCalledTimes(1);
  expect(deleteRoutineRoom).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.deleteRoutineRoomUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.delete_routine_room_use_case");
});
