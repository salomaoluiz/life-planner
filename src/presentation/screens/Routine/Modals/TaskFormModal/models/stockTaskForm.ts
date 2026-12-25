import {
  ROUTINE_STOCK_LINK_LIMIT,
  RoutineStockLink,
  RoutineStockLinkInput,
  RoutineStockUnit,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  routineDisplay,
  RoutineDisplayUnit,
  routineQuantityLabel,
  toStorageQuantity,
} from "@domain/services/routine/routineQuantityLabel";
import {
  LinkQuantityError,
  linkQuantityError,
  routineStockState,
} from "@domain/services/routine/routineStockState";

// Spec 186 FR 3-5, 17 (artboards "Web · Tarefa", "Celular · Tarefa"): the "Consumes from stock" block of the task form. A link is
// typed in the display unit of its item (g and mL below 1, kg and L from 1, un) and stored in the unit of the item.
export interface StockFormLink {
  description: string;
  displayUnit: RoutineDisplayUnit;
  // The day the item runs out by the routines (only a saved link has one).
  forecastEmptyDate: null | string;
  itemId: string;
  // The unit changed after the link was saved: the quantity must be typed again.
  paused: boolean;
  // What the user typed, in `displayUnit`.
  quantityText: string;
  // In the unit of the item (the API answer, or what the lean list says).
  stockQuantity: number;
  unit: RoutineStockUnit;
}

export interface StockLinkHint {
  paused: boolean;
  stock: string;
  times: number;
}

// What the lean stock list tells about an item (the picker and the unit of a paused link).
export interface StockPickItem {
  description: string;
  id: string;
  quantity: number;
  unit: RoutineStockUnit;
}

// A new link starts at one unit, or 100 g / 100 mL (the user adjusts it).
const START_LOOSE = 100;

export function canAddLink(links: StockFormLink[]): boolean {
  return links.length < ROUTINE_STOCK_LINK_LIMIT;
}

// Whole days from `today` to `date` (both `YYYY-MM-DD`).
export function daysUntil(date: string, today: string): number {
  return Math.round((toUtc(date) - toUtc(today)) / DAY_MS);
}

// "No item linked" when none; the item that runs out first by the routines otherwise (a link not saved yet has no date).
export function earliestForecast(
  links: StockFormLink[],
): null | { date: string; description: string } {
  const dated = links
    .filter((link) => !link.paused && link.forecastEmptyDate !== null)
    .sort((a, b) =>
      (a.forecastEmptyDate as string).localeCompare(
        b.forecastEmptyDate as string,
      ),
    );
  const first = dated[0];

  return first
    ? {
        date: first.forecastEmptyDate as string,
        description: first.description,
      }
    : null;
}

export function linkError(link: StockFormLink): LinkQuantityError | undefined {
  return linkQuantityError(link.unit, linkQuantity(link));
}

export function linkFromItem(item: StockPickItem): StockFormLink {
  const loose = item.unit !== "unit";

  return {
    description: item.description,
    displayUnit: defaultDisplayUnit(item.unit, loose ? 0 : 1),
    forecastEmptyDate: null,
    itemId: item.id,
    paused: false,
    quantityText: loose ? String(START_LOOSE) : "1",
    stockQuantity: item.quantity,
    unit: item.unit,
  };
}

// The hint under a row: the stock and how many times it lasts at the typed quantity.
export function linkHint(link: StockFormLink, locale?: string): StockLinkHint {
  const state = routineStockState({
    item: { quantity: link.stockQuantity, unit: link.unit },
    linkQuantity: linkQuantity(link),
    linkUnit: link.unit,
  });

  return {
    paused: link.paused,
    stock: routineQuantityLabel(link.stockQuantity, link.unit, locale),
    times: state.timesLeft,
  };
}

// The typed quantity in the unit of the item (`NaN` when it is not a number).
export function linkQuantity(link: StockFormLink): number {
  return toStorageQuantity(link.quantityText, link.unit, link.displayUnit);
}

// A saved task: the quantities as stored (a paused link keeps its number, in the unit it was typed).
export function linksFromTask(links: RoutineStockLink[]): StockFormLink[] {
  return links.map((link) => {
    const shown = routineDisplay(link.quantity, link.unit);

    return {
      description: link.description,
      displayUnit: shown.unit,
      forecastEmptyDate: link.forecastEmptyDate,
      itemId: link.itemId,
      paused: link.state === "PAUSED",
      quantityText: String(shown.amount),
      stockQuantity: link.stockQuantity,
      unit: link.unit,
    };
  });
}

// A paused link is typed in the unit the item has now (the lean list knows it); the number the user typed stays.
export function resolveLink(
  link: StockFormLink,
  item: StockPickItem | undefined,
): StockFormLink {
  if (!link.paused || !item || item.unit === link.unit) {
    return link;
  }

  return {
    ...link,
    displayUnit: defaultDisplayUnit(item.unit, 0),
    stockQuantity: item.quantity,
    unit: item.unit,
  };
}

// The task body: the whole list, in the unit of each item, as the API takes it.
export function toStockInputs(links: StockFormLink[]): RoutineStockLinkInput[] {
  return links.map((link) => ({
    itemId: link.itemId,
    quantity: linkQuantity(link),
  }));
}

// "g" and "mL" while the amount is below 1000 of them, else kg and L.
function defaultDisplayUnit(
  unit: RoutineStockUnit,
  amount: number,
): RoutineDisplayUnit {
  if (unit === "unit") {
    return "un";
  }

  const large = amount >= 1;

  if (unit === "kilogram") {
    return large ? "kg" : "g";
  }

  return large ? "L" : "mL";
}

const DAY_MS = 86_400_000;

function toUtc(day: string): number {
  const [year, month, date] = day.split("-").map(Number);

  return Date.UTC(year, month - 1, date);
}
