import { act, renderHook } from "@testing-library/react-native";

import { asyncStorage } from "@infrastructure/storage";

import useSummaryUiState from "./useSummaryUiState";

jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD default to Week AND All", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue(null);

  const { result } = renderHook(() => useSummaryUiState("u-1"));

  expect(result.current.kind).toBe("WEEK");
  expect(result.current.ownerId).toBe("ALL");
});

it("SHOULD restore the stored kind AND owner of this user only", () => {
  const stored: Record<string, string> = {
    "routines.summary.kind.u-1": "MONTH",
    "routines.summary.owner.u-1": "f-1",
  };

  jest
    .mocked(asyncStorage.getString)
    .mockImplementation((key: string) => stored[key] ?? null);

  const { result } = renderHook(() => useSummaryUiState("u-1"));

  expect(result.current.kind).toBe("MONTH");
  expect(result.current.ownerId).toBe("f-1");
  expect(renderHook(() => useSummaryUiState("u-2")).result.current.kind).toBe(
    "WEEK",
  );
});

it("SHOULD ignore a corrupt value AND a storage that throws", () => {
  jest.mocked(asyncStorage.getString).mockImplementation(() => {
    throw new Error("x");
  });
  jest.mocked(asyncStorage.setString).mockImplementation(() => {
    throw new Error("x");
  });

  const { result } = renderHook(() => useSummaryUiState("u-1"));

  expect(result.current.kind).toBe("WEEK");

  act(() => result.current.setKind("MONTH"));

  expect(result.current.kind).toBe("MONTH");
});

it("SHOULD write the choice under the per-user keys", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue(null);

  const { result } = renderHook(() => useSummaryUiState("u-1"));

  act(() => {
    result.current.setKind("MONTH");
    result.current.setOwnerId("PERSONAL");
  });

  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.summary.kind.u-1",
    "MONTH",
  );
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.summary.owner.u-1",
    "PERSONAL",
  );
});

it("SHOULD start from the seed of a deep link over the stored values", () => {
  jest.mocked(asyncStorage.getString).mockReturnValue("MONTH");

  const { result } = renderHook(() =>
    useSummaryUiState("u-1", { kind: "WEEK", ownerId: "f-9" }),
  );

  expect(result.current.kind).toBe("WEEK");
  expect(result.current.ownerId).toBe("f-9");
});

it("SHOULD not read nor write the device WITHOUT a user", () => {
  const { result } = renderHook(() => useSummaryUiState(""));

  act(() => {
    result.current.setKind("MONTH");
    result.current.setOwnerId("f-1");
  });

  expect(result.current.kind).toBe("MONTH");
  expect(result.current.ownerId).toBe("f-1");
  expect(asyncStorage.getString).not.toHaveBeenCalled();
  expect(asyncStorage.setString).not.toHaveBeenCalled();
});
