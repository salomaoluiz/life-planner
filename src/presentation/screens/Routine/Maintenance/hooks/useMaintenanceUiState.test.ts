import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useMaintenanceUiState from "./useMaintenanceUiState";

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(asyncStorage, "getString").mockReturnValue(null);
  jest.spyOn(asyncStorage, "setString").mockImplementation(() => undefined);
});

it("SHOULD start on every owner AND every room WHEN nothing is stored", () => {
  const { result } = renderHook(() => useMaintenanceUiState("user-1"));

  expect(result.current.ownerId).toBe("ALL");
  expect(result.current.roomId).toBe("ALL");
});

it("SHOULD restore what was stored for the user", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ ownerId: "f-1", roomId: "room-1" }));

  const { result } = renderHook(() => useMaintenanceUiState("user-1"));

  expect(asyncStorage.getString).toHaveBeenCalledWith(
    "routines.maintenance.ui.user-1",
  );
  expect(result.current.ownerId).toBe("f-1");
  expect(result.current.roomId).toBe("room-1");
});

it("SHOULD ignore a corrupt stored value", () => {
  jest.spyOn(asyncStorage, "getString").mockReturnValue("{not json");

  const { result } = renderHook(() => useMaintenanceUiState("user-1"));

  expect(result.current.ownerId).toBe("ALL");
});

it("SHOULD store the room AND reset it WHEN the owner changes", () => {
  const { result } = renderHook(() => useMaintenanceUiState("user-1"));

  act(() => result.current.setRoomId("room-1"));
  expect(asyncStorage.setString).toHaveBeenLastCalledWith(
    "routines.maintenance.ui.user-1",
    JSON.stringify({ ownerId: "ALL", roomId: "room-1" }),
  );

  act(() => result.current.setOwnerId("f-1"));
  expect(result.current.roomId).toBe("ALL");
  expect(result.current.ownerId).toBe("f-1");
});

it("SHOULD fall back to every owner AND every room WHEN the stored fields are empty or not text", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ ownerId: "", roomId: 3 }));

  const { result } = renderHook(() => useMaintenanceUiState("user-1"));

  expect(result.current.ownerId).toBe("ALL");
  expect(result.current.roomId).toBe("ALL");
});

it("SHOULD NOT read or store anything WHEN there is no user", () => {
  const { result } = renderHook(() => useMaintenanceUiState(""));

  expect(asyncStorage.getString).not.toHaveBeenCalled();

  act(() => result.current.setRoomId("room-1"));

  expect(result.current.roomId).toBe("room-1");
  expect(asyncStorage.setString).not.toHaveBeenCalled();
});
