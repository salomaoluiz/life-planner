import { useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  BudgetCategory,
  BudgetLine,
  BudgetState,
  TripBudgetResult,
} from "@domain/entities/travel/TripBudgetEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import {
  barShares,
  BUDGET_PREVIEW_LINES,
  BudgetStatus,
  lineStatus,
  percentOf,
} from "@screens/Travel/models/budgetModel";
import { localToday } from "@screens/Travel/models/tripDates";

// The line (or `OTHER`) the expenses are filtered by, with the name the chip shows.
export interface BudgetFilter {
  id: string;
  name: string;
}

export interface BudgetRow {
  amount: null | number;
  archived: boolean;
  consumedPct: number;
  // Child categories with rows that count on the line (FR 17 hint).
  hintNames: string[];
  icon: string;
  // `OTHER` for the "Others" row, else the id of the line.
  id: string;
  index: number;
  isOther: boolean;
  name: string;
  planned: number;
  plannedPct: number;
  restOfSubtree: boolean;
  spent: number;
  state: BudgetState;
  status?: BudgetStatus;
  // The stored look of the category (user data).
  tint?: string;
  tone: "accent" | "error" | "warning";
}

export type BudgetSectionVM = ReturnType<typeof useBudgetSectionViewModel>;

export const OTHER_LINE_ID = "OTHER";

export default useBudgetSectionViewModel;

function toneOf(state: BudgetState): BudgetRow["tone"] {
  if (state === "OVER") {
    return "error";
  }

  return state === "WARNING" ? "warning" : "accent";
}

function toRow(
  line: BudgetLine,
  index: number,
  categories: Map<string, BudgetCategory>,
): BudgetRow {
  const category = categories.get(line.categoryId);
  const shares = barShares(line);

  return {
    amount: line.amount,
    archived: category?.archived ?? false,
    consumedPct: shares.consumedPct,
    hintNames: line.childHint
      .map((id) => categories.get(id)?.name)
      .filter((name): name is string => !!name),
    icon: category?.icon ?? "tag",
    id: line.id,
    index,
    isOther: false,
    name: category?.name ?? "",
    planned: line.planned,
    plannedPct: shares.plannedPct,
    restOfSubtree: line.restOfSubtree,
    spent: line.spent,
    state: line.state,
    status: lineStatus(line),
    tint: category?.color,
    tone: toneOf(line.state),
  };
}

// Spec 146 section 8: the "Budget" section above the expenses. The query is its own (a finance write marks it stale), a
// line is a button that filters the expenses list below (the id travels through `selectedLineId`).
function useBudgetSectionViewModel(trip: Trip, canWrite: boolean) {
  const { getLocale } = useTranslationLocale();
  const { openModal } = useModalNavigation();
  const [showAll, setShowAll] = useState(false);
  const today = localToday();
  const query = useQuery<TripBudgetResult>({
    cacheKey: travelKeys.budget(trip.id),
    fetch: async () =>
      useCases.getTripBudgetUseCase.execute({ id: trip.id, today }),
  });
  const result = query.data;
  const budget = result?.budget ?? null;
  const categories = new Map(
    (result?.categories ?? []).map((category) => [category.id, category]),
  );
  const lines = (budget?.lines ?? []).map((line, index) =>
    toRow(line, index, categories),
  );
  const other: BudgetRow | undefined = budget
    ? {
        amount: budget.other.amount,
        archived: false,
        consumedPct: barShares(budget.other).consumedPct,
        hintNames: [],
        icon: "dots-horizontal",
        id: OTHER_LINE_ID,
        index: lines.length,
        isOther: true,
        name: "",
        planned: budget.other.planned,
        plannedPct: barShares(budget.other).plannedPct,
        restOfSubtree: false,
        spent: budget.other.spent,
        state: budget.other.state,
        status:
          budget.other.amount === null
            ? undefined
            : lineStatus({ ...budget.other, usedBp: budget.other.usedBp }),
        tone: toneOf(budget.other.state),
      }
    : undefined;
  const hasOtherRow =
    !!other &&
    (budget?.other.amount !== null || other.spent !== 0 || other.planned !== 0);
  const all = [...lines, ...(other && hasOtherRow ? [other] : [])];
  const readOnly = (result?.readOnly ?? false) || trip.readOnly;

  return {
    budget,
    canEdit: canWrite && !readOnly,
    errorKey:
      query.error && !result ? ("travel.budget.error" as const) : undefined,
    hidden: readOnly && !budget,
    isEmpty: !!result && !budget,
    isLoading: query.isFetching && !result,
    languageTag: getLocale().languageTag,
    onEdit: () =>
      openModal("travel_budget", { id: trip.id, ownerId: trip.owner.id }),
    onRetry: async () => query.refetch(),
    onToggleAll: () => setShowAll((value) => !value),
    percentUsed: budget ? percentOf(budget.total.usedBp) : 0,
    previewCount: BUDGET_PREVIEW_LINES,
    rows: all,
    showAll,
  };
}
