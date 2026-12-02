import {
  ClosingDraftEntity,
  ClosingDraftStep,
  PurchaseRowEntity,
} from "@domain/entities/stock/PurchaseEntity";

export interface Breakdown {
  // receipt − priced items: the adjustment (all priced), what the single row receives, or the "Sem preço" part.
  differenceCents: number;
  mode: BreakdownMode;
  noPriceCount: number;
  pricedSumCents: number;
}

export type BreakdownMode =
  | "ALL_PRICED"
  | "SINGLE_FILLED"
  | "TOTAL_BELOW"
  | "UNKNOWN_PART"
  | "UNPRICED";

export interface RowEdit {
  priceCents?: number;
  unknown?: boolean;
  // kg/L rows are weighed at the checkout: the quantity typed at closing (FR 28).
  weight?: string;
}

// FR 28: how the receipt total closes against the rows (mirrors the server rule; the server decides).
export function breakdownOf(input: {
  edits: Record<string, RowEdit | undefined>;
  receiptTotalCents: number;
  rows: PurchaseRowEntity[];
}): Breakdown {
  const lines = input.rows.map((row) => ({
    line: lineTotalOf(row, input.edits[row.id]),
    unknown: input.edits[row.id]?.unknown === true,
  }));
  const pricedSumCents = lines.reduce((sum, row) => sum + (row.line ?? 0), 0);
  const missing = lines.filter((row) => row.line === undefined);
  const unmarked = missing.filter((row) => !row.unknown);
  const differenceCents = input.receiptTotalCents - pricedSumCents;

  if (missing.length === 0) {
    return {
      differenceCents,
      mode: "ALL_PRICED",
      noPriceCount: 0,
      pricedSumCents,
    };
  }

  if (missing.length === 1 && unmarked.length === 1) {
    return {
      differenceCents,
      mode: differenceCents > 0 ? "SINGLE_FILLED" : "TOTAL_BELOW",
      noPriceCount: 1,
      pricedSumCents,
    };
  }

  if (unmarked.length > 0) {
    return {
      differenceCents,
      mode: "UNPRICED",
      noPriceCount: unmarked.length,
      pricedSumCents,
    };
  }

  return {
    differenceCents,
    mode: differenceCents >= 0 ? "UNKNOWN_PART" : "TOTAL_BELOW",
    noPriceCount: missing.length,
    pricedSumCents,
  };
}

// FR 14: the unit price typed × the quantity (the weight at closing for kg/L rows), rounded half up.
export function lineTotalOf(
  row: PurchaseRowEntity,
  edit?: RowEdit,
): number | undefined {
  if (edit?.unknown) {
    return undefined;
  }

  if (edit?.priceCents !== undefined && edit.priceCents > 0) {
    const quantity = parseWeight(edit.weight) ?? row.quantity ?? 1;

    return Math.round(edit.priceCents * quantity);
  }

  return row.lineTotalCents;
}

export function parseWeight(text?: string): number | undefined {
  const value = Number((text ?? "").replace(",", "."));

  return Number.isFinite(value) && value > 0 ? value : undefined;
}

export const CLOSE_STEPS = [
  "prices",
  "newItems",
  "expirations",
  "payment",
] as const;
export type CloseStep = (typeof CLOSE_STEPS)[number];

// Spec 138 FR 10: the wizard state the server keeps so any device resumes the closing.
export interface ClosingState {
  accepted: Record<string, boolean | undefined>;
  brandChoices: Record<string, string>;
  dateText: string;
  defaultCategoryId?: string;
  edits: Record<string, RowEdit | undefined>;
  matches: Record<string, string | undefined>;
  receiptTotalCents: number;
  source?: { id: string; type: "ACCOUNT" | "CARD" };
  step: CloseStep;
}

// The steps without anything to ask are skipped (FR 29, 31).
export function visibleSteps(input: {
  hasExpirations: boolean;
  hasNewItems: boolean;
}): CloseStep[] {
  return CLOSE_STEPS.filter((step) => {
    if (step === "newItems") {
      return input.hasNewItems;
    }

    return step === "expirations" ? input.hasExpirations : true;
  });
}

const DRAFT_STEPS: Record<CloseStep, ClosingDraftStep> = {
  expirations: "EXPIRATIONS",
  newItems: "NEW_ITEMS",
  payment: "PAYMENT",
  prices: "PRICES",
};

// The state a draft restores. A step that is no longer visible (no new items left) opens at the next visible one
// (FR 16); a rest of the draft without a field keeps the default.
export function applyDraft(
  draft: ClosingDraftEntity,
  steps: CloseStep[],
): ClosingState & { stepIndex: number } {
  const edits: ClosingState["edits"] = {};
  const matches: ClosingState["matches"] = {};
  const accepted: ClosingState["accepted"] = {};
  const brandChoices: ClosingState["brandChoices"] = {};

  for (const [rowId, row] of Object.entries(draft.rows ?? {})) {
    if (
      row.unitPriceCents !== undefined ||
      row.unknownPrice !== undefined ||
      row.weight !== undefined
    ) {
      edits[rowId] = {
        priceCents: row.unitPriceCents,
        unknown: row.unknownPrice,
        weight: row.weight,
      };
    }

    if (row.itemId) {
      matches[rowId] = row.itemId;
    }

    if (row.acceptedSuggestion) {
      accepted[rowId] = true;
    }

    if (row.brandId) {
      brandChoices[rowId] = row.brandId;
    }
  }

  const payment = draft.payment;
  const wanted = CLOSE_STEPS.indexOf(stepOf(draft.step));
  const stepIndex = Math.max(
    0,
    steps.findIndex((step) => CLOSE_STEPS.indexOf(step) >= wanted),
  );

  return {
    accepted,
    brandChoices,
    dateText: payment?.date ?? "",
    defaultCategoryId: draft.defaultFinanceCategoryId,
    edits,
    matches,
    receiptTotalCents: draft.receiptTotalCents ?? 0,
    source: sourceOf(payment),
    step: steps[stepIndex] ?? "prices",
    stepIndex,
  };
}

// FR 10: the draft the wizard saves for the current state; only what was typed goes in.
export function toDraft(state: ClosingState): ClosingDraftEntity {
  const rows: NonNullable<ClosingDraftEntity["rows"]> = {};
  const rowIds = new Set([
    ...Object.keys(state.accepted),
    ...Object.keys(state.brandChoices),
    ...Object.keys(state.edits),
    ...Object.keys(state.matches),
  ]);

  for (const rowId of rowIds) {
    const edit = state.edits[rowId];

    rows[rowId] = {
      acceptedSuggestion: state.accepted[rowId] ? true : undefined,
      brandId: state.brandChoices[rowId],
      itemId: state.matches[rowId],
      unitPriceCents: edit?.priceCents,
      unknownPrice: edit?.unknown,
      weight: edit?.weight,
    };
  }

  return {
    defaultFinanceCategoryId: state.defaultCategoryId,
    payment: {
      accountId: state.source?.type === "ACCOUNT" ? state.source.id : undefined,
      creditCardId: state.source?.type === "CARD" ? state.source.id : undefined,
      date: state.dateText || undefined,
    },
    receiptTotalCents: state.receiptTotalCents || undefined,
    rows,
    step: DRAFT_STEPS[state.step],
    version: 1,
  };
}

function sourceOf(
  payment: ClosingDraftEntity["payment"],
): ClosingState["source"] {
  if (payment?.accountId) {
    return { id: payment.accountId, type: "ACCOUNT" };
  }

  return payment?.creditCardId
    ? { id: payment.creditCardId, type: "CARD" }
    : undefined;
}

function stepOf(step: ClosingDraftStep): CloseStep {
  return (
    (Object.keys(DRAFT_STEPS) as CloseStep[]).find(
      (key) => DRAFT_STEPS[key] === step,
    ) ?? "prices"
  );
}
