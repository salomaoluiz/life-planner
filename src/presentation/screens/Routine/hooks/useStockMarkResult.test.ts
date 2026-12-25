import { renderHook } from "@testing-library/react-native";

import useStockMarkResult, { STOCK_TOAST_MS } from "./useStockMarkResult";

const consumed = {
  consumed: 0.2,
  description: "Dog food",
  fromExpiredLot: false,
  itemId: "i-1",
  outOfStock: false,
  remaining: 1,
  requested: 0.2,
  unit: "kilogram" as const,
};

it("SHOULD answer null for an empty consumption (a task without links keeps its usual toast)", () => {
  const { result } = renderHook(() => useStockMarkResult());

  expect(result.current.toast([])).toBeNull();
  expect(result.current.restoredToast([])).toBeNull();
});

it("SHOULD build a 6 second toast with the title AND the hint of what was taken out", () => {
  const { result } = renderHook(() => useStockMarkResult());
  const toast = result.current.toast([consumed]);

  expect(toast?.durationMs).toBe(STOCK_TOAST_MS);
  expect(STOCK_TOAST_MS).toBe(6000);
  expect(toast?.message).toContain("routines.stock.toast.took");
  expect(toast?.hint).toContain("routines.stock.toast.left");
});

it("SHOULD leave the hint out when there is nothing to add", () => {
  const { result } = renderHook(() => useStockMarkResult());
  const toast = result.current.toast([{ ...consumed, skipped: "USER" }]);

  expect(toast?.message).toBe("routines.stock.toast.nothing");
  expect(toast).not.toHaveProperty("hint");
});

it("SHOULD build the toast of what a revert put back", () => {
  const { result } = renderHook(() => useStockMarkResult());
  const toast = result.current.restoredToast([
    { description: "Dog food", itemId: "i-1", quantity: 0.2, unit: "kilogram" },
  ]);

  expect(toast?.message).toContain("routines.stock.toast.restored");
  expect(toast?.durationMs).toBe(STOCK_TOAST_MS);
});
