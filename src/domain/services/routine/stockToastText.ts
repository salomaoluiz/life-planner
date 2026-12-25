import { RoutineConsumption } from "@domain/entities/routine/RoutineStockEntities";

import { routineQuantityLabel } from "./routineQuantityLabel";

// The keys the toast text needs (a subset of the translation keys, so the app `t` is assignable).
export type StockToastKey =
  | "routines.stock.chip"
  | "routines.stock.toast.and"
  | "routines.stock.toast.expiredLot"
  | "routines.stock.toast.left"
  | "routines.stock.toast.nothing"
  | "routines.stock.toast.ranOut"
  | "routines.stock.toast.restored"
  | "routines.stock.toast.took";

export interface StockToastText {
  // Empty when there is nothing to add under the title.
  hint: string;
  title: string;
}

export type StockToastTranslate = (
  key: StockToastKey,
  params?: Record<string, unknown>,
) => string;

// The toast after undoing a done mark: what was put back in the stock.
export function stockRestoredText(
  restored: {
    description: string;
    quantity: number;
    unit: RoutineConsumption["unit"];
  }[],
  t: StockToastTranslate,
  locale?: string,
): string {
  return t("routines.stock.toast.restored", {
    items: joinItems(
      restored.map((entry) => ({ ...entry, consumed: entry.quantity })),
      t,
      locale,
    ),
  });
}

// Spec 186 FR 18: the toast after a mark that took (or tried to take) quantities out of the stock. One item:
// "Took out 200 g of Dog food" + "Dog food: 1 kg left."; several are joined with "and"; an item that ran out says so; an
// item skipped (by the user, a paused or a missing link) is not mentioned; nothing taken at all is "Done, nothing taken
// out of the stock".
export function stockToastText(
  consumption: RoutineConsumption[],
  t: StockToastTranslate,
  locale?: string,
): StockToastText {
  const taken = consumption.filter(
    (entry) => entry.skipped === undefined && entry.consumed > 0,
  );
  const hints: string[] = [];

  taken.forEach((entry) => {
    if (!entry.outOfStock) {
      hints.push(
        t("routines.stock.toast.left", {
          item: entry.description,
          left: routineQuantityLabel(entry.remaining, entry.unit, locale),
        }),
      );
    }
  });

  consumption.forEach((entry) => {
    if (entry.skipped === undefined && entry.outOfStock) {
      hints.push(t("routines.stock.toast.ranOut", { item: entry.description }));
    }
  });

  if (taken.some((entry) => entry.fromExpiredLot)) {
    hints.push(t("routines.stock.toast.expiredLot"));
  }

  if (taken.length === 0) {
    return { hint: hints.join(" "), title: t("routines.stock.toast.nothing") };
  }

  return {
    hint: hints.join(" "),
    title: t("routines.stock.toast.took", {
      items: joinItems(taken, t, locale),
    }),
  };
}

function joinItems(
  entries: {
    consumed: number;
    description: string;
    unit: RoutineConsumption["unit"];
  }[],
  t: StockToastTranslate,
  locale?: string,
): string {
  const parts = entries.map((entry) =>
    t("routines.stock.chip", {
      item: entry.description,
      quantity: routineQuantityLabel(entry.consumed, entry.unit, locale),
    }),
  );

  return parts.join(` ${t("routines.stock.toast.and")} `);
}
