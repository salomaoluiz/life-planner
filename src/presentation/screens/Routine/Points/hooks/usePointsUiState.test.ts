import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import usePointsUiState, {
  pointsUiStorageKey,
  readPointsFamilyId,
} from "./usePointsUiState";

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(asyncStorage, "getString").mockReturnValue(null);
  jest.spyOn(asyncStorage, "setString").mockImplementation(() => undefined);
});

it("SHOULD key the remembered family by user", () => {
  expect(pointsUiStorageKey("u-1")).toBe("routines.points.ui.u-1");
});

it("SHOULD read the remembered family AND ignore a corrupt value", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValueOnce(JSON.stringify({ familyId: "f-2" }))
    .mockReturnValueOnce("{broken")
    .mockReturnValueOnce(null);

  expect(readPointsFamilyId("u-1")).toBe("f-2");
  expect(readPointsFamilyId("u-1")).toBe("");
  expect(readPointsFamilyId("u-1")).toBe("");
});

it("SHOULD remember the chosen family", () => {
  const { result } = renderHook(() => usePointsUiState("u-1"));

  act(() => result.current.setFamilyId("f-3"));

  expect(result.current.familyId).toBe("f-3");
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.points.ui.u-1",
    JSON.stringify({ familyId: "f-3" }),
  );
});
