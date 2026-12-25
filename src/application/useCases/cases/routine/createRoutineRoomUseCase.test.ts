import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createRoutineRoomUseCase from "./createRoutineRoomUseCase";

const createRoutineRoom = jest.fn();
const useCase = createRoutineRoomUseCase({
  routineRepository: { createRoutineRoom },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  createRoutineRoom.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(createRoutineRoom).toHaveBeenCalledTimes(1);
  expect(createRoutineRoom).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.createRoutineRoomUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  createRoutineRoom.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.create_routine_room_use_case");
});
