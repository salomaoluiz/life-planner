import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useTemplatesUiState, {
  readTemplatesFilter,
  templatesUiStorageKey,
} from "./useTemplatesUiState";

jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the stored filter of the user AND ignore a corrupt one", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue("PET");

  expect(readTemplatesFilter("u-1")).toBe("PET");
  expect(asyncStorage.getString).toHaveBeenCalledWith(
    "routines.templates.filter.u-1",
  );

  jest.mocked(asyncStorage.getString).mockReturnValue("nope");

  expect(readTemplatesFilter("u-1")).toBe("ALL");

  jest.mocked(asyncStorage.getString).mockImplementation(() => {
    throw new Error("x");
  });

  expect(readTemplatesFilter("u-1")).toBe("ALL");
});

it("SHOULD store the filter per user WHEN it changes", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue(null);

  const { result } = renderHook(() => useTemplatesUiState("u-1"));

  act(() => result.current.setFilter("MINE"));

  expect(result.current.filter).toBe("MINE");
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    templatesUiStorageKey("u-1"),
    "MINE",
  );
});

it("SHOULD not store anything before the user is known", () => {
  const { result } = renderHook(() => useTemplatesUiState(""));

  act(() => result.current.setFilter("PET"));

  expect(asyncStorage.setString).not.toHaveBeenCalled();
});
