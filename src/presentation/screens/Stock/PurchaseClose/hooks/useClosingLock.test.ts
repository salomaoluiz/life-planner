import { act, renderHook } from "@testing-library/react-native";
import { AppState } from "react-native";

import { useCases } from "@application/useCases";
import { ApiBusinessError, GenericError } from "@domain/entities/errors";
import { subscribeToEvents } from "@infrastructure/sse";

import useClosingLock, { CLOSING_HEARTBEAT_MS } from "./useClosingLock";

jest.mock("@infrastructure/sse", () => ({ subscribeToEvents: jest.fn() }));
jest.mock("@infrastructure/deviceId", () => ({
  getDeviceId: () => "device-a",
}));
jest.mock("@application/useCases", () => ({
  useCases: { closingLockUseCase: { execute: jest.fn(), uniqueName: "lock" } },
}));

const execute = jest.mocked(useCases.closingLockUseCase.execute);
const conflict = Object.assign(new GenericError(), {
  context: {
    error: new ApiBusinessError(
      "x",
      409,
      {},
      { by: { id: "u2", name: "Ana" }, code: "PURCHASE_CLOSING" },
    ),
  },
});
const appState: { listener: (state: string) => void } = {
  listener: () => undefined,
};

beforeEach(() => {
  jest.clearAllMocks();
  execute.mockResolvedValue(undefined);
  jest.spyOn(AppState, "addEventListener").mockImplementation(((
    _event: string,
    listener: (state: string) => void,
  ) => {
    appState.listener = listener;

    return { remove: jest.fn() };
  }) as never);
});

function setup() {
  return renderHook(() =>
    useClosingLock({ id: "p1", listId: "l1", userId: "u1" }),
  );
}

it("SHOULD take the lock, become ready AND release on background AND take it again on return", async () => {
  const { result } = setup();

  await act(async () => undefined);
  expect(result.current.ready).toBe(true);
  expect(result.current.lost).toBeUndefined();

  act(() => appState.listener("background"));
  expect(execute).toHaveBeenLastCalledWith({ id: "p1", release: true });

  execute.mockClear();
  await act(async () => appState.listener("active"));
  expect(execute).toHaveBeenCalledWith({ id: "p1", takeOver: false });
});

it("SHOULD report who took the lock WHEN another member holds it AND skip the heartbeat while read-only", async () => {
  jest.useFakeTimers();

  try {
    execute.mockRejectedValueOnce(conflict);
    const { result } = setup();

    await act(async () => undefined);
    expect(result.current.lost).toEqual({ kind: "OTHER_USER", name: "Ana" });

    execute.mockClear();
    await act(async () => {
      jest.advanceTimersByTime(CLOSING_HEARTBEAT_MS);
    });
    expect(execute).not.toHaveBeenCalled();

    // "Assumir de volta" goes through takeOver and clears the read-only state.
    await act(async () => {
      await result.current.take(true);
    });
    expect(execute).toHaveBeenCalledWith({ id: "p1", takeOver: true });
    expect(result.current.lost).toBeUndefined();
  } finally {
    jest.useRealTimers();
  }
});

it("SHOULD stay quiet WHEN the take fails for another reason", async () => {
  execute.mockRejectedValueOnce(new Error("offline"));
  const { result } = setup();

  await act(async () => undefined);

  expect(result.current.lost).toBeUndefined();
  expect(result.current.ready).toBe(false);
});

it("SHOULD turn read-only WHEN a purchase.closing event shows another device of the same user", async () => {
  const { result } = setup();

  await act(async () => undefined);

  const { onMessage } = jest.mocked(subscribeToEvents).mock.calls[0][0];

  act(() =>
    onMessage({
      data: JSON.stringify({
        payload: { by: { id: "u1", name: "Eu" }, deviceId: "device-b" },
        purchaseId: "p1",
      }),
      event: "purchase.closing",
    }),
  );
  expect(result.current.lost).toEqual({ kind: "SAME_USER_OTHER_DEVICE" });
});

it("SHOULD ignore the events of this device", async () => {
  const { result } = setup();

  await act(async () => undefined);

  const { onMessage } = jest.mocked(subscribeToEvents).mock.calls[0][0];

  act(() =>
    onMessage({
      data: JSON.stringify({
        payload: { by: { id: "u1", name: "Eu" }, deviceId: "device-a" },
        purchaseId: "p1",
      }),
      event: "purchase.closing",
    }),
  );
  expect(result.current.lost).toBeUndefined();
});

it("SHOULD do nothing without a purchase id", () => {
  renderHook(() => useClosingLock({}));

  expect(execute).not.toHaveBeenCalled();
});
