import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import reorderRoutineRoomsUseCase from "./reorderRoutineRoomsUseCase";

const reorderRoutineRooms = jest.fn();
const useCase = reorderRoutineRoomsUseCase({
  routineRepository: { reorderRoutineRooms },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository once with the params AND return its result", async () => {
  reorderRoutineRooms.mockResolvedValue("result");

  expect(await useCase.execute("p" as never)).toBe("result");
  expect(reorderRoutineRooms).toHaveBeenCalledTimes(1);
  expect(reorderRoutineRooms).toHaveBeenCalledWith("p");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  reorderRoutineRooms.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.reorderRoutineRoomsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  reorderRoutineRooms.mockRejectedValue(error);

  await expect(useCase.execute("p" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.reorder_routine_rooms_use_case");
});
