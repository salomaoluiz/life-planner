import {
  RoutineConsumption,
  RoutineConsumptionSkip,
  RoutineRestored,
  RoutineStockHomeLink,
  RoutineStockLink,
  RoutineStockLinkCleared,
  RoutineStockLinkLite,
  RoutineStockMode,
  RoutineStockState,
  RoutineStockUnit,
} from "@domain/entities/routine/RoutineStockEntities";
type Json = Record<string, unknown>;

const STATES: RoutineStockState[] = ["LOW", "OK", "OUT", "PAUSED"];
const UNITS: RoutineStockUnit[] = ["kilogram", "liter", "unit"];
const SKIPS: RoutineConsumptionSkip[] = ["MISSING", "PAUSED", "USER"];

// Spec 186 section 7: the quantities travel as decimal strings with 3 places ("0.200"); a number is accepted too. An
// older API (no links) or a value this app does not know never crashes a read: no links, the `AUTO` mode, `OK`.
class RoutineStockModel {
  static toCleared(data: unknown): RoutineStockLinkCleared[] {
    return list(data).map((row) => ({
      itemName: String(row.itemName ?? ""),
      taskId: String(row.taskId ?? ""),
      taskName: String(row.taskName ?? ""),
    }));
  }

  static toConsumption(data: unknown): RoutineConsumption[] {
    return list(data).map((row) => ({
      consumed: toQuantity(row.consumed),
      description: String(row.description ?? ""),
      fromExpiredLot: row.fromExpiredLot === true,
      itemId: String(row.itemId ?? ""),
      outOfStock: row.outOfStock === true,
      remaining: toQuantity(row.remaining),
      requested: toQuantity(row.requested),
      ...(SKIPS.includes(row.skipped as RoutineConsumptionSkip)
        ? { skipped: row.skipped as RoutineConsumptionSkip }
        : {}),
      unit: RoutineStockModel.toUnit(row.unit),
    }));
  }

  static toHomeLinks(data: unknown): RoutineStockHomeLink[] {
    return list(data).flatMap((row) =>
      row.state === "LOW" || row.state === "OUT"
        ? [{ itemId: String(row.itemId ?? ""), state: row.state }]
        : [],
    );
  }

  // The task view: carries the forecast date.
  static toLinks(data: unknown): RoutineStockLink[] {
    return list(data).map((row) => ({
      ...RoutineStockModel.toLinkLite(row),
      forecastEmptyDate:
        typeof row.forecastEmptyDate === "string"
          ? row.forecastEmptyDate
          : null,
    }));
  }

  // The occurrence views.
  static toLinksLite(data: unknown): RoutineStockLinkLite[] {
    return list(data).map((row) => RoutineStockModel.toLinkLite(row));
  }

  // An unknown mode is `AUTO` (the default of every task).
  static toMode(data: unknown): RoutineStockMode {
    return data === "ASK" ? "ASK" : "AUTO";
  }

  static toRestored(data: unknown): RoutineRestored[] {
    return list(data).map((row) => ({
      description: String(row.description ?? ""),
      itemId: String(row.itemId ?? ""),
      quantity: toQuantity(row.quantity),
      unit: RoutineStockModel.toUnit(row.unit),
    }));
  }

  // An unknown unit is `unit`: it never reaches a calculation that divides by a scale.
  static toUnit(data: unknown): RoutineStockUnit {
    return UNITS.includes(data as RoutineStockUnit)
      ? (data as RoutineStockUnit)
      : "unit";
  }

  private static toLinkLite(row: Json): RoutineStockLinkLite {
    return {
      description: String(row.description ?? ""),
      itemId: String(row.itemId ?? ""),
      quantity: toQuantity(row.quantity),
      state: STATES.includes(row.state as RoutineStockState)
        ? (row.state as RoutineStockState)
        : "OK",
      stockQuantity: toQuantity(row.stockQuantity),
      timesLeft: Number(row.timesLeft ?? 0) || 0,
      unit: RoutineStockModel.toUnit(row.unit),
    };
  }
}

export function list(data: unknown): Json[] {
  return Array.isArray(data)
    ? data.filter((row): row is Json => typeof row === "object" && row !== null)
    : [];
}

// "0.200" or 0.2: a quantity that cannot be read is 0 (never NaN).
export function toQuantity(value: unknown): number {
  const number = typeof value === "string" ? Number(value) : value;

  return typeof number === "number" && Number.isFinite(number) ? number : 0;
}

export default RoutineStockModel;
