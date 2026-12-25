import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import invalidateRoutineRooms from "./invalidateRoutineRooms";
import useRoomMutations from "./useRoomMutations";

jest.mock("./invalidateRoutineRooms", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    createRoutineRoomUseCase: { execute: jest.fn() },
    deleteRoutineRoomUseCase: { execute: jest.fn() },
    reorderRoutineRoomsUseCase: { execute: jest.fn() },
    updateRoutineRoomUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => jest.clearAllMocks());

const owner = { ownerId: "fam-1", ownerType: OwnerType.FAMILY };

it("SHOULD create a room AND refetch the rooms", async () => {
  jest
    .mocked(useCases.createRoutineRoomUseCase.execute)
    .mockResolvedValue({ id: "room-1" } as never);
  const { result } = renderHook(() => useRoomMutations());
  const input = { color: "#C2410C", icon: "home", name: "Kitchen", ...owner };

  let created: unknown;
  await act(async () => {
    created = await result.current.create(input);
  });

  expect(useCases.createRoutineRoomUseCase.execute).toHaveBeenCalledWith(input);
  expect(created).toEqual({ id: "room-1" });
  expect(invalidateRoutineRooms).toHaveBeenCalledTimes(1);
  expect(result.current.busy).toBe(false);
});

it("SHOULD update with the id AND the fields, reorder AND delete, each refetching", async () => {
  const { result } = renderHook(() => useRoomMutations());

  await act(async () => {
    await result.current.update("room-1", { name: "Cozinha" });
    await result.current.reorder({ ids: ["room-1"], ...owner });
    await result.current.remove("room-1");
  });

  expect(useCases.updateRoutineRoomUseCase.execute).toHaveBeenCalledWith({
    id: "room-1",
    name: "Cozinha",
  });
  expect(useCases.reorderRoutineRoomsUseCase.execute).toHaveBeenCalledWith({
    ids: ["room-1"],
    ...owner,
  });
  expect(useCases.deleteRoutineRoomUseCase.execute).toHaveBeenCalledWith(
    "room-1",
  );
  expect(invalidateRoutineRooms).toHaveBeenCalledTimes(3);
});

it("SHOULD rethrow the error without refetching AND leave busy false", async () => {
  const error = new Error("ROOM_NAME_TAKEN");
  jest
    .mocked(useCases.createRoutineRoomUseCase.execute)
    .mockRejectedValue(error);
  const { result } = renderHook(() => useRoomMutations());

  await act(async () => {
    await expect(
      result.current.create({
        color: "#C2410C",
        icon: "home",
        name: "x",
        ...owner,
      }),
    ).rejects.toBe(error);
  });

  expect(invalidateRoutineRooms).not.toHaveBeenCalled();
  expect(result.current.busy).toBe(false);
});
