import {
  RoutineConsumptionInput,
  RoutineStockLink,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  routineDisplay,
  RoutineDisplayUnit,
  routineQuantityLabel,
  toStorageQuantity,
} from "@domain/services/routine/routineQuantityLabel";
import { linkQuantityError } from "@domain/services/routine/routineStockState";

export type AskBadgeKey = "low" | "ok" | "out" | "review";

export interface AskCardModel {
  badgeKey: AskBadgeKey;
  itemId: string;
  // The line under the quantity: how much is in stock, or why the item is not taken out.
  line:
    | { kind: "inStock"; stock: string; times: number }
    | { kind: "list"; stock: string }
    | { kind: "paused" };
  name: string;
  skipped: boolean;
  state: RoutineStockLink["state"];
  text: string;
  unitLabel: RoutineDisplayUnit;
}

// What the user changed on one card of the ask modal (an untouched card has no edit).
export interface AskEdit {
  skipped?: boolean;
  text?: string;
}

export type AskEdits = Record<string, AskEdit | undefined>;

export interface ConsumptionBody {
  input: RoutineConsumptionInput[];
  // A typed quantity the API would refuse (zero, too many decimals, not a number).
  invalid: boolean;
}

// Spec 186 FR 8-9 (artboards "Web · Marcar feita com estoque", "Celular · Hoje" sheet): the cards of the ask modal, one per link,
// each starting at the quantity of the link in its display unit (g and mL below 1, kg and L from 1).
export function askCards(
  links: RoutineStockLink[],
  edits: AskEdits,
  locale?: string,
): AskCardModel[] {
  return links.map((link) => {
    const shown = routineDisplay(link.quantity, link.unit);
    const edit = edits[link.itemId];

    return {
      badgeKey: badgeKey(link.state),
      itemId: link.itemId,
      line: stockLine(link, locale),
      name: link.description,
      skipped: edit?.skipped === true,
      state: link.state,
      text: edit?.text ?? String(shown.amount),
      unitLabel: shown.unit,
    };
  });
}

// The body of the mark: an entry per card; a skipped one says so, an edited quantity is sent in the unit of the link.
export function toConsumptionBody(
  links: RoutineStockLink[],
  edits: AskEdits,
): ConsumptionBody {
  let invalid = false;
  const input = links.map((link): RoutineConsumptionInput => {
    const edit = edits[link.itemId];

    if (edit?.skipped) {
      return { itemId: link.itemId, skip: true };
    }

    const shown = routineDisplay(link.quantity, link.unit);

    if (edit?.text === undefined || edit.text === String(shown.amount)) {
      return { itemId: link.itemId };
    }

    const quantity = toStorageQuantity(edit.text, link.unit, shown.unit);

    if (linkQuantityError(link.unit, quantity) !== undefined) {
      invalid = true;
    }

    return { itemId: link.itemId, quantity };
  });

  return { input, invalid };
}

function badgeKey(state: RoutineStockLink["state"]): AskBadgeKey {
  return {
    LOW: "low" as const,
    OK: "ok" as const,
    OUT: "out" as const,
    PAUSED: "review" as const,
  }[state];
}

function stockLine(
  link: RoutineStockLink,
  locale?: string,
): AskCardModel["line"] {
  if (link.state === "PAUSED") {
    return { kind: "paused" };
  }

  const stock = routineQuantityLabel(link.stockQuantity, link.unit, locale);

  return link.state === "OUT"
    ? { kind: "list", stock }
    : { kind: "inStock", stock, times: link.timesLeft };
}
