import { InvoiceSplitEntity } from "@domain/entities/financial/CardInvoiceEntity";

import type { InvoicePurchaseUIModel } from "./CardInvoiceUIModel";
import { PendingState } from "./TransactionUIModel";

// Spec 130: what an invoice lists, in invoice order: a plain purchase, or ONE split with its parts below it.
export type InvoiceEntry =
  | { kind: "purchase"; purchase: InvoicePurchaseUIModel }
  | { kind: "split"; split: InvoiceSplitUIModel };

// One split of an invoice. With a filter only the matching parts are in `parts` (`matchedCount` of `partCount`), the
// amount is the matching share and `totalCents` is the whole purchase.
export interface InvoiceSplitUIModel {
  date: Date;
  description: string;
  id: string;
  // Every part is being deleted (spec 061): the parent line and its parts are struck.
  isDeleting: boolean;
  isFiltered: boolean;
  matchedCents: number;
  matchedCount: number;
  othersCents: number;
  othersCount: number;
  partCount: number;
  // In `splitPosition` order.
  parts: InvoicePurchaseUIModel[];
  pendingState?: PendingState;
  stockPurchaseId?: string;
  totalCents: number;
}

// A part whose split has no summary (should not happen) stays a plain purchase. A split sits where its first part is.
function buildInvoiceEntries(
  purchases: InvoicePurchaseUIModel[],
  splits?: Record<string, InvoiceSplitEntity>,
): InvoiceEntry[] {
  const groups = new Map<string, InvoicePurchaseUIModel[]>();
  const order: (InvoicePurchaseUIModel | string)[] = [];

  purchases.forEach((purchase) => {
    if (!purchase.splitId || !splits?.[purchase.splitId]) {
      order.push(purchase);

      return;
    }

    const group = groups.get(purchase.splitId);

    if (group) {
      group.push(purchase);
    } else {
      groups.set(purchase.splitId, [purchase]);
      order.push(purchase.splitId);
    }
  });

  return order.map((item): InvoiceEntry => {
    if (typeof item !== "string") {
      return { kind: "purchase", purchase: item };
    }
    const parts = [...(groups.get(item) ?? [])].sort(
      (a, b) => (a.splitPosition ?? 0) - (b.splitPosition ?? 0),
    );

    return {
      kind: "split",
      split: toSplit(item, (splits ?? {})[item], parts),
    };
  });
}

function toSplit(
  id: string,
  summary: InvoiceSplitEntity,
  parts: InvoicePurchaseUIModel[],
): InvoiceSplitUIModel {
  const states = parts.map((part) => part.pendingState);
  let pendingState: PendingState | undefined;

  if (states.every((state) => state === "deleting")) {
    pendingState = "deleting";
  } else if (states.includes("saving")) {
    pendingState = "saving";
  }

  return {
    date: parts[0].date,
    description: summary.description,
    id,
    isDeleting: pendingState === "deleting",
    isFiltered: summary.matchedCount < summary.partCount,
    matchedCents: summary.matchedTotal,
    matchedCount: summary.matchedCount,
    othersCents: Math.max(0, summary.total - summary.matchedTotal),
    othersCount: Math.max(0, summary.partCount - summary.matchedCount),
    partCount: summary.partCount,
    parts,
    pendingState,
    stockPurchaseId: summary.stockPurchaseId,
    totalCents: summary.total,
  };
}

export { buildInvoiceEntries };
