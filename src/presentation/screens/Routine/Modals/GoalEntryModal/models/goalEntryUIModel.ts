import {
  RoutineGoalDayView,
  RoutineGoalEntry,
} from "@domain/entities/routine/RoutineGoalEntities";
import {
  formatGoalAmount,
  GoalAmountParse,
  goalChips,
  parseGoalAmount,
} from "@domain/services/routine/routineGoalAmount";
import { TranslationKeys } from "@presentation/i18n/types";
import { goalPct } from "@screens/Routine/models/GoalUIModel";
import { goalUnitText } from "@screens/Routine/models/goalUnitText";

export interface GoalDayPill {
  date: string;
  label: string;
}

export interface GoalEntryRow {
  amount: number;
  id: string;
  label: string;
  time: string;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// The inline error of the typed amount ("Copos aceitam só inteiros."): empty text says nothing.
export function amountIssue(
  text: string,
  parsed: GoalAmountParse,
): "RANGE" | "SCALE" | null {
  return text.trim() === "" || parsed.ok ? null : parsed.reason;
}

export function barPct(view: RoutineGoalDayView): number {
  return goalPct(view.day.total, view.day.goal);
}

export function chipRows(
  step: number,
  languageTag: string,
): { amount: number; label: string }[] {
  return goalChips(step).map((amount) => ({
    amount,
    label: `+${formatGoalAmount(amount, languageTag)}`,
  }));
}

// "Hoje", "Ontem", then "Ter 22": the days that take entries, newest first.
export function dayPills(
  dates: string[],
  t: Translate,
  formatDay: (date: string) => string,
): GoalDayPill[] {
  function labelOf(date: string, index: number): string {
    if (index === 0) {
      return t("routines.goal.today");
    }

    return index === 1 ? t("routines.goal.yesterday") : formatDay(date);
  }

  return dates.map((date, index) => ({ date, label: labelOf(date, index) }));
}

// "+2 copos" with its time; the last entries come first on the phone (the sheet shows 4).
export function entryRows(
  view: RoutineGoalDayView,
  input: {
    formatTime: (instant: string) => string;
    languageTag: string;
    t: Translate;
  },
): GoalEntryRow[] {
  return view.entries.map((entry: RoutineGoalEntry) => ({
    amount: entry.amount,
    id: entry.id,
    label: input.t("routines.goal.entryLine", {
      amount: formatGoalAmount(entry.amount, input.languageTag),
      unit: goalUnitText(input.t, view.day, entry.amount),
    }),
    time: input.formatTime(entry.loggedAt),
  }));
}

export function parseTyped(
  text: string,
  view: RoutineGoalDayView | undefined,
): GoalAmountParse {
  return view
    ? parseGoalAmount(text, view.day.unit)
    : { ok: false, reason: "RANGE" };
}
