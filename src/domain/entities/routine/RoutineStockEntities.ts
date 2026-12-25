// What a mark took out of one linked item, in link order (quantities are in `unit`).
export interface RoutineConsumption {
  consumed: number;
  description: string;
  fromExpiredLot: boolean;
  itemId: string;
  outOfStock: boolean;
  remaining: number;
  requested: number;
  skipped?: RoutineConsumptionSkip;
  unit: RoutineStockUnit;
}

// The body of a done mark: one entry per item to change; `skip` leaves it in the stock this time.
export interface RoutineConsumptionInput {
  itemId: string;
  quantity?: number;
  skip?: boolean;
}

// FR 18: why an item was not taken out of the stock on a mark.
export type RoutineConsumptionSkip = "MISSING" | "PAUSED" | "USER";

// What undoing a done mark put back in the stock (DONE -> SKIPPED).
export interface RoutineRestored {
  description: string;
  itemId: string;
  quantity: number;
  unit: RoutineStockUnit;
}

// The Home pending rows: only the links that are LOW or OUT.
export interface RoutineStockHomeLink {
  itemId: string;
  state: "LOW" | "OUT";
}

// The task view (`GET /routines/:id`, the task writes and the task history).
export interface RoutineStockLink {
  description: string;
  // The day the item runs out by the routines (only when its forecast is OK or SCHEDULED).
  forecastEmptyDate: null | string;
  itemId: string;
  // In `unit`, the unit stored on the link.
  quantity: number;
  state: RoutineStockState;
  // In the unit of the item (for a `PAUSED` link that is not `unit`).
  stockQuantity: number;
  timesLeft: number;
  unit: RoutineStockUnit;
}

// Move to a family: a link whose item has no namesake in the family is dropped.
export interface RoutineStockLinkCleared {
  itemName: string;
  taskId: string;
  taskName: string;
}

// The body of a task write: the whole list is replaced; `[]` removes every link; absent = unchanged.
export interface RoutineStockLinkInput {
  itemId: string;
  quantity: number;
}

// The occurrence views (day, week, overdue, history, maintenance): the link without the forecast date.
export type RoutineStockLinkLite = Omit<RoutineStockLink, "forecastEmptyDate">;

// FR 6: the task takes the quantities out by itself (`AUTO`) or asks first (`ASK`).
export type RoutineStockMode = "ASK" | "AUTO";

// FR 17: the state of one link; `PAUSED` = the item unit changed after the link was saved.
export type RoutineStockState = "LOW" | "OK" | "OUT" | "PAUSED";

// Spec 186: a routine task takes quantities out of the stock when it is marked done. The modules do not share types
// at the API, so the stock unit is its own union here (the values are the ones of the stock `StockUnits`).
export type RoutineStockUnit = "kilogram" | "liter" | "unit";

// Mirrors of the API constants (`ROUTINE_STOCK_*`): at most 5 items per task, "low" under 3 times left.
export const ROUTINE_STOCK_LINK_LIMIT = 5;
export const ROUTINE_STOCK_LOW_TIMES = 3;
export const ROUTINE_STOCK_MAX_QUANTITY = 1_000_000;
export const ROUTINE_STOCK_MODES: RoutineStockMode[] = ["AUTO", "ASK"];
