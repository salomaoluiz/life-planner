import { formatAmount } from "@components/AmountText/formatAmount";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  LinkRoutineExpensesInput,
  RoutineExpenseCandidate,
  RoutineExpenseCategory,
  RoutineExpenseGroupType,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { candidateKey } from "@domain/services/routine/expenseSelection";
import { addDays, shortDay } from "@screens/Routine/models/dates";
import { NO_TASK } from "@screens/Routine/models/expenseTasks";

export interface CandidateLabels {
  installments: (count: number) => string;
  linkedTo: (routine: string) => string;
  personal: (payer: string) => string;
  projected: string;
  series: string;
  split: string;
}

export interface CandidatePeriod {
  days: number;
  from: string;
  to: string;
}

export interface CandidateRowModel {
  amount: string;
  description: string;
  groupId: string;
  key: string;
  linkedLabel?: string;
  meta: string;
  selected: boolean;
}

export interface RefusedLine {
  description: string;
  key: string;
  reason: string;
}

// Spec 187 decision 12: the candidates cover the last 90 days; "go back" adds 90 days at a time up to 2 years (the API answers 400
// beyond that).
export const DEFAULT_DAYS = 90;
export const MAX_DAYS = 730;

// "22 dec · Pet › Food · Visa card · Bruno": the day, the category path, the source (or "<payer> · personal"), then what the
// group is (installments, series, split, planned). A category the requester cannot read is left out.
export function candidateMeta(
  candidate: RoutineExpenseCandidate,
  categories: Record<string, RoutineExpenseCategory>,
  labels: CandidateLabels,
  languageTag: string,
): string {
  const category = candidate.categoryId
    ? categories[candidate.categoryId]
    : undefined;
  const source = candidate.payer
    ? labels.personal(candidate.payer.name)
    : candidate.sourceName;

  return [
    shortDay(candidate.date, languageTag),
    category && category.path.length > 0
      ? category.path.join(" › ")
      : undefined,
    source,
    groupLabel(candidate, labels),
    candidate.projected ? labels.projected : undefined,
  ]
    .filter((part): part is string => !!part)
    .join(" · ");
}

export function candidateRows(
  candidates: RoutineExpenseCandidate[],
  selected: Record<string, RoutineExpenseCandidate>,
  categories: Record<string, RoutineExpenseCategory>,
  labels: CandidateLabels,
  languageTag: string,
): CandidateRowModel[] {
  return candidates.map((candidate) => {
    const key = candidateKey(candidate);

    return {
      amount: formatAmount(
        candidate.value,
        languageTag,
        toCurrencyCode(candidate.currency),
        candidate.kind === "INCOME" ? "INCOME" : undefined,
      ),
      description: candidate.description,
      groupId: candidate.groupId,
      key,
      linkedLabel: candidate.currentRoutine
        ? labels.linkedTo(candidate.currentRoutine.name)
        : undefined,
      meta: candidateMeta(candidate, categories, labels, languageTag),
      selected: key in selected,
    };
  });
}

export function canGoBack(days: number): boolean {
  return days < MAX_DAYS;
}

export function extendDays(days: number): number {
  return Math.min(MAX_DAYS, days + DEFAULT_DAYS);
}

// The body of the link request: one item per picked group, the task only when one was chosen.
export function linkBody(
  selected: Record<string, RoutineExpenseCandidate>,
  taskId: string,
): Omit<LinkRoutineExpensesInput, "routineId"> {
  return {
    items: Object.values(selected).map((candidate) => ({
      groupId: candidate.groupId,
      groupType: candidate.groupType,
    })),
    ...(taskId === NO_TASK ? {} : { taskId }),
  };
}

export function periodOf(today: string, days: number): CandidatePeriod {
  return { days, from: addDays(today, -days), to: today };
}

// The picked groups the API refused (`ROUTINE_LINK_NOT_ALLOWED`), with the description to show next to the reason.
export function refusedLines(
  items: { groupId: string; reason: string }[],
  selected: Record<string, RoutineExpenseCandidate>,
): RefusedLine[] {
  const picked = Object.values(selected);

  return items.map((item) => ({
    description:
      picked.find((candidate) => candidate.groupId === item.groupId)
        ?.description ?? "",
    key: item.groupId,
    reason: item.reason,
  }));
}

function groupLabel(
  candidate: RoutineExpenseCandidate,
  labels: CandidateLabels,
): string | undefined {
  if (
    candidate.groupType === RoutineExpenseGroupType.INSTALLMENT_PLAN &&
    candidate.installmentCount
  ) {
    return labels.installments(candidate.installmentCount);
  }

  if (candidate.groupType === RoutineExpenseGroupType.RECURRENCE) {
    return labels.series;
  }

  return candidate.groupType === RoutineExpenseGroupType.SPLIT
    ? labels.split
    : undefined;
}
