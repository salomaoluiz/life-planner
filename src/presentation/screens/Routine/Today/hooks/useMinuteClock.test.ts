import { act, renderHook } from "@testing-library/react-native";

import useMinuteClock from "./useMinuteClock";

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-12-21T12:00:30Z"));
});

afterEach(() => jest.useRealTimers());

it("SHOULD read the clock of the zone at once", () => {
  const { result } = renderHook(() => useMinuteClock("UTC"));

  expect(result.current).toEqual({ minutes: 720, today: "2026-12-21" });
});

it("SHOULD move every minute", () => {
  const { result } = renderHook(() => useMinuteClock("UTC"));

  act(() => {
    jest.advanceTimersByTime(60_000);
  });

  expect(result.current.minutes).toBe(721);
});

it("SHOULD follow a change of zone", () => {
  const { rerender, result } = renderHook(
    ({ zone }: { zone: string }) => useMinuteClock(zone),
    { initialProps: { zone: "UTC" } },
  );

  rerender({ zone: "Asia/Tokyo" });

  expect(result.current.minutes).toBe(21 * 60);
});

it("SHOULD stop the timer on unmount", () => {
  const { unmount } = renderHook(() => useMinuteClock("UTC"));

  unmount();

  expect(jest.getTimerCount()).toBe(0);
});
