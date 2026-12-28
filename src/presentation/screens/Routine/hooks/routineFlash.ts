import { useEffect, useState } from "react";

import {
  RoutineConsumption,
  RoutineStockLinkCleared,
} from "@domain/entities/routine/RoutineStockEntities";
import { stockToastText } from "@domain/services/routine/stockToastText";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

// Spec 184 decision 11: a one-shot message handed from a modal that closes to the screen below it (the detail shows
// "Routine created with N tasks"). It lives in memory only: it is read and cleared by the screen.
export type FlashMessage =
  | "routines.addTemplate.done"
  | "routines.addTemplate.doneSkipped"
  | "routines.expenses.flash.linked"
  | "routines.expenses.flash.taskChanged"
  | "routines.expenses.flash.unlinked"
  | "routines.markDone.toastDone"
  | "routines.markStock.toast"
  | "routines.review.created"
  | "routines.saveTemplate.done"
  | "routines.saveTemplate.replaced"
  | "routines.toast.roomsCleared"
  | "routines.toast.stockCleared";

export interface RoutineFlash {
  // Spec 186 FR 9, 18: what the ask modal took out of the stock (the text is built from it, not from a key).
  consumption?: RoutineConsumption[];
  count?: number;
  message: FlashMessage;
  // Spec 187 FR 4: the groups the link moved from another routine ("2 expenses linked · 1 moved from another routine").
  moved?: number;
  // Spec 185 FR 22: "<task> marked as done" (`name`) with an Undo that deletes this mark.
  name?: string;
  // Spec 185 FR 25: the names of the rooms a template created; the message gets "Rooms created: ..." after it.
  rooms?: string[];
  skipped?: number;
  // Spec 186 FR 24: the stock links the move to a family dropped (the detail lists them in a warning panel).
  stockCleared?: RoutineStockLinkCleared[];
  undo?: { dueDate: string; taskId: string };
}

type FlashMessageCounted = Exclude<
  FlashMessage,
  | "routines.expenses.flash.taskChanged"
  | "routines.expenses.flash.unlinked"
  | "routines.markDone.toastDone"
  | "routines.markStock.toast"
  | "routines.saveTemplate.done"
  | "routines.saveTemplate.replaced"
>;

type Listener = (flash: null | RoutineFlash) => void;

// The text of a flash: the counted messages pick their plural form, the others are plain.
export function flashText(
  flash: RoutineFlash,
  t: (key: TranslationKeys, params?: Record<string, unknown>) => string,
): string {
  const text = baseText(flash, t);

  if (flash.moved && flash.moved > 0) {
    return `${text} · ${t(pluralKey("routines.expenses.flash.moved", flash.moved), { count: flash.moved })}`;
  }

  return flash.rooms && flash.rooms.length > 0
    ? `${text} · ${t("routines.toast.roomsCreated", { names: flash.rooms.join(", ") })}`
    : text;
}

// Spec 185 FR 24 and spec 186 FR 24: what the detail says after "Move to family": the rooms lost (the toast) and the stock
// links dropped (the toast when no room was lost, and always the panel). `null` = nothing to say.
export function movedFlash(result: {
  roomsCleared: number;
  stockLinksCleared: RoutineStockLinkCleared[];
}): null | RoutineFlash {
  const stockCleared =
    result.stockLinksCleared.length > 0 ? result.stockLinksCleared : undefined;

  if (result.roomsCleared > 0) {
    return {
      count: result.roomsCleared,
      message: "routines.toast.roomsCleared",
      stockCleared,
    };
  }

  return stockCleared
    ? {
        count: new Set(stockCleared.map((link) => link.taskId)).size,
        message: "routines.toast.stockCleared",
        stockCleared,
      }
    : null;
}

function baseText(
  flash: RoutineFlash,
  t: (key: TranslationKeys, params?: Record<string, unknown>) => string,
): string {
  if (flash.consumption) {
    return stockToastText(flash.consumption, t).title;
  }

  if (flash.name !== undefined) {
    return t(flash.message as TranslationKeys, { name: flash.name });
  }

  if (flash.count === undefined) {
    return t(flash.message as TranslationKeys);
  }

  return t(pluralKey(flash.message as FlashMessageCounted, flash.count), {
    count: flash.count,
    skipped: flash.skipped ?? 0,
  });
}

let current: null | RoutineFlash = null;
const listeners = new Set<Listener>();

export function setRoutineFlash(flash: RoutineFlash): void {
  publish(flash);
}

export function useRoutineFlash(): {
  dismiss: () => void;
  flash: null | RoutineFlash;
} {
  const [flash, setFlash] = useState<null | RoutineFlash>(current);

  useEffect(() => {
    listeners.add(setFlash);
    setFlash(current);

    return () => {
      listeners.delete(setFlash);
    };
  }, []);

  return { dismiss: () => publish(null), flash };
}

function publish(flash: null | RoutineFlash) {
  current = flash;
  listeners.forEach((listener) => listener(flash));
}
