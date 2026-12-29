import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useBalanceUiState from "./useBalanceUiState";

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(asyncStorage, "getString").mockReturnValue(null);
  jest.spyOn(asyncStorage, "setString").mockImplementation(() => undefined);
});

it("SHOULD start with no family WHEN nothing is stored", () => {
  expect(
    renderHook(() => useBalanceUiState("user-1")).result.current.familyId,
  ).toBe("");
});

it("SHOULD restore the family stored for the user", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ familyId: "family-2" }));

  const { result } = renderHook(() => useBalanceUiState("user-1"));

  expect(asyncStorage.getString).toHaveBeenCalledWith(
    "routines.balance.ui.user-1",
  );
  expect(result.current.familyId).toBe("family-2");
});

it("SHOULD ignore a corrupt value", () => {
  jest.spyOn(asyncStorage, "getString").mockReturnValue("{not json");

  expect(
    renderHook(() => useBalanceUiState("user-1")).result.current.familyId,
  ).toBe("");
});

it("SHOULD ignore a stored family that is not text", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ familyId: 5 }));

  expect(
    renderHook(() => useBalanceUiState("user-1")).result.current.familyId,
  ).toBe("");
});

it("SHOULD remember the chosen family per user", () => {
  const { result } = renderHook(() => useBalanceUiState("user-1"));

  act(() => result.current.setFamilyId("family-3"));

  expect(result.current.familyId).toBe("family-3");
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.balance.ui.user-1",
    JSON.stringify({ familyId: "family-3" }),
  );
});

it("SHOULD NOT touch the storage WITHOUT a user", () => {
  const { result } = renderHook(() => useBalanceUiState(""));

  act(() => result.current.setFamilyId("family-3"));

  expect(asyncStorage.getString).not.toHaveBeenCalled();
  expect(asyncStorage.setString).not.toHaveBeenCalled();
});
