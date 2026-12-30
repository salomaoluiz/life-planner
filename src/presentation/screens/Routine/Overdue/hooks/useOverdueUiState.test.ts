import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useOverdueUiState, {
  overdueUiStorageKey,
  readOverdueUiState,
} from "./useOverdueUiState";

jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD default to all WHEN nothing is stored OR the value is corrupt", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue(null);
  expect(readOverdueUiState("u-1")).toEqual({ person: "all" });

  jest.mocked(asyncStorage.getString).mockReturnValue("{nope");
  expect(readOverdueUiState("u-1")).toEqual({ person: "all" });

  jest.mocked(asyncStorage.getString).mockReturnValue('{"person":3}');
  expect(readOverdueUiState("u-1")).toEqual({ person: "all" });
});

it("SHOULD read the stored person AND save a new one under the user key", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue('{"person":"u-2"}');

  const { result } = renderHook(() => useOverdueUiState("u-1"));

  expect(result.current.person).toBe("u-2");

  act(() => result.current.setPerson("mine"));

  expect(result.current.person).toBe("mine");
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.overdue.ui.u-1",
    '{"person":"mine"}',
  );
  expect(overdueUiStorageKey("u-1")).toBe("routines.overdue.ui.u-1");
});

it("SHOULD NOT touch the storage WHEN there is no user yet", () => {
  const { result } = renderHook(() => useOverdueUiState(""));

  act(() => result.current.setPerson("mine"));

  expect(asyncStorage.getString).not.toHaveBeenCalled();
  expect(asyncStorage.setString).not.toHaveBeenCalled();
});
