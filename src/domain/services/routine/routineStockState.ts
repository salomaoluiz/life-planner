import {
  ROUTINE_STOCK_LOW_TIMES,
  ROUTINE_STOCK_MAX_QUANTITY,
  RoutineStockState,
  RoutineStockUnit,
} from "@domain/entities/routine/RoutineStockEntities";

// Why a typed link quantity is refused (the keys the form maps to its error text); `undefined` = valid.
export type LinkQuantityError = "DECIMALS" | "REQUIRED" | "TOO_LARGE" | "WHOLE";

export interface RoutineStockStateInput {
  item: { minQuantity?: null | number; quantity: number; unit: string };
  linkQuantity: number;
  linkUnit: string;
}

export interface RoutineStockStateResult {
  state: RoutineStockState;
  timesLeft: number;
}

const MILLI = 1000;

// Spec 186: pure copy of the stock quantity rule (above zero, at most 1,000,000, whole for `unit`, up to 3 decimals for
// kg and L); the API answers `STOCK_QUANTITY_INVALID` for the same cases.
export function linkQuantityError(
  unit: RoutineStockUnit,
  quantity: number,
): LinkQuantityError | undefined {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return "REQUIRED";
  }

  if (quantity > ROUTINE_STOCK_MAX_QUANTITY) {
    return "TOO_LARGE";
  }

  if (unit === "unit") {
    return Number.isInteger(quantity) ? undefined : "WHOLE";
  }

  return Math.abs(quantity * MILLI - Math.round(quantity * MILLI)) > 1e-6
    ? "DECIMALS"
    : undefined;
}

// Spec 186 FR 17: pure mirror of the API `stockState` (same fixture rows). `timesLeft` counts on integer thousandths, so
// 0.6 / 0.2 is exactly 3. PAUSED = the item unit changed after the link was saved. OUT wins over LOW; a minimum of 0 or
// none never triggers by itself.
export function routineStockState(
  input: RoutineStockStateInput,
): RoutineStockStateResult {
  const { item, linkQuantity, linkUnit } = input;

  if (linkUnit !== item.unit) {
    return { state: "PAUSED", timesLeft: 0 };
  }

  const available = toMilli(item.quantity);
  const needed = toMilli(linkQuantity);
  const timesLeft =
    needed > 0 && available > 0 ? Math.floor(available / needed) : 0;

  if (item.quantity <= 0) {
    return { state: "OUT", timesLeft: 0 };
  }

  const minimum = item.minQuantity ?? 0;

  if (
    (minimum > 0 && item.quantity <= minimum) ||
    timesLeft < ROUTINE_STOCK_LOW_TIMES
  ) {
    return { state: "LOW", timesLeft };
  }

  return { state: "OK", timesLeft };
}

function toMilli(quantity: number): number {
  return Math.round(quantity * MILLI);
}
