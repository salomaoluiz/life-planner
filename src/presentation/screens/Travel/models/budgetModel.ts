import {
  BudgetCategory,
  BudgetLine,
  BudgetState,
  TripBudgetResult,
} from "@domain/entities/travel/TripBudgetEntities";
import { TranslationKeys } from "@presentation/i18n/types";

import { moveItem } from "./tripForm";

// Spec 146 FR 1: a budget has 0 to 30 lines.
export const MAX_BUDGET_LINES = 30;
// The mobile section shows this many lines and "See all N lines" opens the rest (FR 17).
export const BUDGET_PREVIEW_LINES = 4;

export interface BudgetFormLine {
  amount: number;
  archived: boolean;
  categoryId: string;
  icon: string;
  // Spec 147: the line counts in the daily allowance.
  inDaily: boolean;
  name: string;
  // The stored look of the category (user data).
  tint: string;
}
export interface BudgetFormState {
  lines: BudgetFormLine[];
  // `null`: "Others" has no amount.
  otherAmount: null | number;
  // Spec 147: Others counts in the daily allowance.
  otherInDaily: boolean;
}

export interface BudgetStatus {
  amountCents?: number;
  key: TranslationKeys;
  percent?: number;
}

// FR 2, 3: one line per category, at most 30; a new line starts with no amount (the user types it).
export function addLine(
  state: BudgetFormState,
  category: BudgetCategory,
): BudgetFormState {
  if (
    state.lines.length >= MAX_BUDGET_LINES ||
    state.lines.some((line) => line.categoryId === category.id)
  ) {
    return state;
  }

  return {
    ...state,
    lines: [
      ...state.lines,
      {
        amount: 0,
        archived: category.archived,
        categoryId: category.id,
        icon: category.icon,
        inDaily: true,
        name: category.name,
        tint: category.color,
      },
    ],
  };
}

// The bar of a line: the spent share solid, the planned share light after it (both clamped by the bar itself).
export function barShares(line: {
  amount: null | number;
  planned: number;
  spent: number;
}): { consumedPct: number; plannedPct: number } {
  if (!line.amount || line.amount <= 0) {
    return { consumedPct: 0, plannedPct: 0 };
  }

  return {
    consumedPct: Math.max(0, (line.spent * 100) / line.amount),
    plannedPct: Math.max(0, (line.planned * 100) / line.amount),
  };
}

// FR 1, 2: at least one line or an Others amount; every line carries an amount.
// Spec 147 FR 5: the amount that feeds the daily allowance (Others only with an amount).
export function formDailyTotal(state: BudgetFormState): number {
  return (
    state.lines.reduce(
      (sum, line) => sum + (line.inDaily ? line.amount : 0),
      0,
    ) + (state.otherInDaily ? (state.otherAmount ?? 0) : 0)
  );
}

export function formError(state: BudgetFormState): "amount" | "empty" | null {
  if (state.lines.length === 0 && state.otherAmount === null) {
    return "empty";
  }

  return state.lines.some((line) => line.amount <= 0) ? "amount" : null;
}

export function formFromResult(result?: TripBudgetResult): BudgetFormState {
  const categories = new Map(
    (result?.categories ?? []).map((category) => [category.id, category]),
  );

  return {
    lines: (result?.budget?.lines ?? []).map((line) => {
      const category = categories.get(line.categoryId);

      return {
        amount: line.amount,
        archived: category?.archived ?? false,
        categoryId: line.categoryId,
        icon: category?.icon ?? "tag",
        inDaily: line.inDaily,
        name: category?.name ?? "",
        tint: category?.color ?? "",
      };
    }),
    otherAmount: result?.budget?.other.amount ?? null,
    otherInDaily: result?.budget?.otherInDaily ?? true,
  };
}

// FR 7: the total budgeted is the lines plus Others.
export function formTotal(state: BudgetFormState): number {
  return (
    state.lines.reduce((sum, line) => sum + line.amount, 0) +
    (state.otherAmount ?? 0)
  );
}

export function lineIsOver(line: Pick<BudgetLine, "state">): boolean {
  return line.state === "OVER";
}

// FR 17: "58% used", "96% used · R$ 1,200 planned", "R$ 420 over", "R$ 20 credit".
export function lineStatus(line: {
  amount: null | number;
  planned: number;
  spent: number;
  state: BudgetState;
  usedBp: null | number;
}): BudgetStatus {
  if (line.spent < 0 && line.planned <= 0) {
    return { amountCents: -line.spent, key: "travel.budget.credit" };
  }
  if (line.state === "OVER" && line.amount !== null) {
    return {
      amountCents: line.spent + line.planned - line.amount,
      key: "travel.budget.over",
    };
  }

  const percent = Math.round((line.usedBp ?? 0) / 100);

  if (line.planned > 0) {
    return {
      amountCents: line.planned,
      key: "travel.budget.usedPlanned",
      percent,
    };
  }

  return { key: "travel.budget.used", percent };
}

export function moveLine(
  state: BudgetFormState,
  index: number,
  direction: -1 | 1,
): BudgetFormState {
  return { ...state, lines: moveItem(state.lines, index, direction) };
}

export function percentOf(usedBp: number): number {
  return Math.round(usedBp / 100);
}

// FR 5: "≈ R$ Y per day in N days", rounded down.
export function perDayOf(cents: number, days: number): number {
  return days > 0 ? Math.floor(cents / days) : 0;
}

export function removeLine(
  state: BudgetFormState,
  categoryId: string,
): BudgetFormState {
  return {
    ...state,
    lines: state.lines.filter((line) => line.categoryId !== categoryId),
  };
}

export function setLineAmount(
  state: BudgetFormState,
  categoryId: string,
  amount: number,
): BudgetFormState {
  return {
    ...state,
    lines: state.lines.map((line) =>
      line.categoryId === categoryId ? { ...line, amount } : line,
    ),
  };
}

export function setLineDaily(
  state: BudgetFormState,
  categoryId: string,
  inDaily: boolean,
): BudgetFormState {
  return {
    ...state,
    lines: state.lines.map((line) =>
      line.categoryId === categoryId ? { ...line, inDaily } : line,
    ),
  };
}

export function toSaveLines(state: BudgetFormState) {
  return state.lines.map(({ amount, categoryId, inDaily }) => ({
    amount,
    categoryId,
    inDaily,
  }));
}
