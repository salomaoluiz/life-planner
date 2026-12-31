import { RoutineStockUnit } from "@domain/entities/routine/RoutineStockEntities";
import { formatAmount } from "@domain/entities/stock/stockQuantity";

// The unit a quantity is typed and shown in: kg and L below 1 are shown as g and mL (spec 116 FR 3).
export type RoutineDisplayUnit = "g" | "kg" | "L" | "mL" | "un";

const MILLI = 1000;

// "0.2" kilogram -> `{ amount: 200, unit: "g" }`; 1.2 kilogram -> `{ amount: 1.2, unit: "kg" }`; 3 unit -> `un`.
export function routineDisplay(
  quantity: number,
  unit: RoutineStockUnit,
): { amount: number; unit: RoutineDisplayUnit } {
  if (unit === "unit") {
    return { amount: quantity, unit: "un" };
  }

  const kilogram = unit === "kilogram";

  if (Math.abs(quantity) < 1) {
    return {
      amount: Math.round(quantity * MILLI),
      unit: kilogram ? "g" : "mL",
    };
  }

  return {
    amount: Math.round(quantity * MILLI) / MILLI,
    unit: kilogram ? "kg" : "L",
  };
}

// Spec 186 FR 14: "200 g", "50 mL", "1.2 kg" ("1,2 kg" in pt-BR), "3 un".
export function routineQuantityLabel(
  quantity: number,
  unit: RoutineStockUnit,
  locale?: string,
): string {
  const display = routineDisplay(quantity, unit);

  return `${formatAmount(display.amount, locale)} ${display.unit}`;
}

// The inverse: what was typed in `displayUnit` as the quantity stored in `unit` ("200" in g -> 0.2 kilogram). A comma or
// a dot is the decimal mark; anything that is not a number is `NaN` (the form shows the required error).
export function toStorageQuantity(
  input: string,
  unit: RoutineStockUnit,
  displayUnit: RoutineDisplayUnit,
): number {
  const text = input.trim().replace(",", ".");

  if (!/^\d+(\.\d*)?$/.test(text)) {
    return Number.NaN;
  }

  const value = Number(text);
  const scaled =
    unit !== "unit" && (displayUnit === "g" || displayUnit === "mL")
      ? value / MILLI
      : value;

  return Math.round(scaled * MILLI) / MILLI;
}
