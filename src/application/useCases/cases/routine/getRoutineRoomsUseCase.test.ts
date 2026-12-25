import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineRoomsUseCase from "./getRoutineRoomsUseCase";

const getRoutineRooms = jest.fn();
const useCase = getRoutineRoomsUseCase({
  routineRepository: { getRoutineRooms },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  getRoutineRooms.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(getRoutineRooms).toHaveBeenCalledTimes(1);
  expect(getRoutineRooms).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineRooms.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineRoomsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineRooms.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_rooms_use_case");
});
