import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useTodayUiState from "./useTodayUiState";

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(asyncStorage, "getString").mockReturnValue(null);
  jest.spyOn(asyncStorage, "setString").mockImplementation(() => undefined);
});

it("SHOULD start by period AND not only mine WHEN nothing is stored", () => {
  const { result } = renderHook(() => useTodayUiState("user-1"));

  expect(result.current.group).toBe("PERIOD");
  expect(result.current.onlyMine).toBe(false);
});

it("SHOULD restore what was stored for the user", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ group: "PERSON", onlyMine: true }));

  const { result } = renderHook(() => useTodayUiState("user-1"));

  expect(asyncStorage.getString).toHaveBeenCalledWith(
    "routines.today.ui.user-1",
  );
  expect(result.current.group).toBe("PERSON");
  expect(result.current.onlyMine).toBe(true);
});

it("SHOULD ignore a corrupt stored value", () => {
  jest.spyOn(asyncStorage, "getString").mockReturnValue("{not json");

  const { result } = renderHook(() => useTodayUiState("user-1"));

  expect(result.current.group).toBe("PERIOD");
  expect(result.current.onlyMine).toBe(false);
});

it("SHOULD write both choices under the key of the user", () => {
  const { result } = renderHook(() => useTodayUiState("user-1"));

  act(() => result.current.setGroup("PERSON"));
  act(() => result.current.setOnlyMine(true));

  expect(asyncStorage.setString).toHaveBeenLastCalledWith(
    "routines.today.ui.user-1",
    JSON.stringify({ group: "PERSON", onlyMine: true }),
  );
  expect(result.current.group).toBe("PERSON");
  expect(result.current.onlyMine).toBe(true);
});

it("SHOULD NOT write without a user", () => {
  const { result } = renderHook(() => useTodayUiState(""));

  act(() => result.current.setOnlyMine(true));

  expect(asyncStorage.setString).not.toHaveBeenCalled();
  expect(result.current.onlyMine).toBe(true);
});

it("SHOULD read an unknown group as by period AND a non-true only mine as false", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ group: "PERIOD", onlyMine: "yes" }));

  const { result } = renderHook(() => useTodayUiState("user-1"));

  expect(result.current.group).toBe("PERIOD");
  expect(result.current.onlyMine).toBe(false);
});

it("SHOULD read the room grouping back AND fall back to period for an unknown value (spec 185)", () => {
  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ group: "ROOM", onlyMine: false }));
  expect(renderHook(() => useTodayUiState("user-1")).result.current.group).toBe(
    "ROOM",
  );

  jest
    .spyOn(asyncStorage, "getString")
    .mockReturnValue(JSON.stringify({ group: "SOMETHING", onlyMine: false }));
  expect(renderHook(() => useTodayUiState("user-1")).result.current.group).toBe(
    "PERIOD",
  );
});
