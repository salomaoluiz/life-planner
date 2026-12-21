import { act, renderHook } from "@tests";

import useIncludeInbox from "./useIncludeInbox";

const mockInvalidate = jest.fn();
let mockValue = true;
const mockListeners = new Set<() => void>();

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: (...args: unknown[]) => mockInvalidate(...args),
}));
jest.mock("@infrastructure/storage", () => ({
  financePreferences: {
    getIncludeInbox: () => mockValue,
    setIncludeInbox: (value: boolean) => {
      mockValue = value;
      mockListeners.forEach((listener) => listener());
    },
    subscribeIncludeInbox: (listener: () => void) => {
      mockListeners.add(listener);

      return () => mockListeners.delete(listener);
    },
  },
}));

beforeEach(() => {
  mockValue = true;
  jest.clearAllMocks();
});

describe("useIncludeInbox (spec 166 FR 19)", () => {
  it("SHOULD read the preference, keep it AND refresh every finance query when it changes", () => {
    const { result } = renderHook(() => useIncludeInbox());

    expect(result.current[0]).toBe(true);

    act(() => result.current[1](false));

    expect(result.current[0]).toBe(false);
    expect(mockInvalidate).toHaveBeenCalledWith(["finance"]);
  });
});
