import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { copyText } from "@infrastructure/clipboard";
import {
  clearPendingCreatedToken,
  getPendingCreatedToken,
  setPendingCreatedToken,
} from "@screens/Integrations/modals/createdTokenStore";

import useTokenCreatedViewModel from "./useTokenCreatedViewModel";

jest.mock("@infrastructure/clipboard", () => ({ copyText: jest.fn() }));

function created() {
  return {
    item: new ApiTokenEntity({
      createdAt: "2026-12-16T15:02:11Z",
      expiresAt: null,
      id: "token-1",
      lastUsedAt: null,
      name: "iPhone Carteira",
      owner: OwnerType.USER,
      ownerId: "user-id",
      ownerName: "Test User",
      prefix: "9fQx",
      scope: ApiTokenScope.FINANCE_INBOX_CREATE,
      state: ApiTokenState.ACTIVE,
    }),
    token: "lpt_test_token_value",
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  clearPendingCreatedToken();
});

afterEach(() => {
  clearPendingCreatedToken();
});

it("SHOULD expose the created token ONCE AND copy it with feedback", async () => {
  setPendingCreatedToken(created());
  const { result } = renderHook(() => useTokenCreatedViewModel());

  expect(result.current.token).toBe("lpt_test_token_value");
  expect(result.current.hasToken).toBe(true);
  expect(result.current.copied).toBe(false);

  await act(async () => {
    await result.current.onCopy();
  });

  expect(copyText).toHaveBeenCalledWith("lpt_test_token_value");
  expect(result.current.copied).toBe(true);
});

it("SHOULD clear the token from memory on close AND on unmount", () => {
  setPendingCreatedToken(created());
  const closed = renderHook(() => useTokenCreatedViewModel());

  act(() => closed.result.current.onClose());

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(getPendingCreatedToken()).toBeUndefined();

  setPendingCreatedToken(created());
  const unmounted = renderHook(() => useTokenCreatedViewModel());
  unmounted.unmount();

  expect(getPendingCreatedToken()).toBeUndefined();
});

it("SHOULD handle a missing token WITHOUT copying", async () => {
  const { result } = renderHook(() => useTokenCreatedViewModel());

  expect(result.current.token).toBe("");
  expect(result.current.hasToken).toBe(false);

  await act(async () => {
    await result.current.onCopy();
  });

  expect(copyText).not.toHaveBeenCalled();
  expect(result.current.copied).toBe(false);
});
