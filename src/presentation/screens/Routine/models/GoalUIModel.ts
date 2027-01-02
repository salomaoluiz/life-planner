import { RoutineOccurrenceGoal } from "@domain/entities/routine/RoutineGoalEntities";
import {
  formatGoalAmount,
  goalChips,
} from "@domain/services/routine/routineGoalAmount";
import { TranslationKeys } from "@presentation/i18n/types";

import { goalUnitText } from "./goalUnitText";

// Spec 191 FR 16: what the habit row shows for an occurrence with a goal. The progress is text ("5 de 8 copos", + "feita" or
// "Parcial"), never only a colour.
export interface GoalRowUI {
  addLabel: string;
  // The step chips of the modal, in the unit of the goal.
  chips: number[];
  done: boolean;
  hasEntries: boolean;
  // "Saúde · último às 13:05" / "Saúde · sem registro ainda".
  meta: string;
  partial: boolean;
  // 0..100, capped.
  pct: number;
  progress: string;
  step: number;
  stepLabel: string;
  tone: "accent" | "income" | "warning";
  unit: string;
}

export interface GoalRowUIInput {
  dueDate: string;
  goal: RoutineOccurrenceGoal;
  languageTag: string;
  // The time of the last entry in the viewer's zone ("13:05"); absent without entries.
  lastAtTime?: string;
  routineName: string;
  skipped: boolean;
  t: Translate;
  today: string;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

export function goalPct(total: number, goal: number): number {
  return goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;
}

export function goalRowUI(input: GoalRowUIInput): GoalRowUI {
  const { dueDate, goal, languageTag, routineName, skipped, t, today } = input;
  const done = goal.total >= goal.goal;
  const past = dueDate < today;
  const partial = past && !done && goal.total > 0 && !skipped;
  const unit = goalUnitText(t, goal, goal.goal);
  const params = {
    goal: formatGoalAmount(goal.goal, languageTag),
    total: formatGoalAmount(goal.total, languageTag),
    unit,
  };
  const progress = partial
    ? t("routines.goal.partial", params)
    : [t("routines.goal.progress", params), done ? t("routines.goal.done") : ""]
        .filter(Boolean)
        .join(" ");
  const last = input.lastAtTime
    ? t("routines.goal.lastAt", { time: input.lastAtTime })
    : t("routines.goal.noEntries");

  return {
    addLabel: t("routines.goal.addA11y", {
      step: formatGoalAmount(goal.step, languageTag),
      unit: goalUnitText(t, goal, goal.step),
    }),
    chips: goalChips(goal.step),
    done,
    hasEntries: goal.total > 0 || goal.lastLoggedAt !== undefined,
    meta: [routineName, past ? "" : last].filter(Boolean).join(" · "),
    partial,
    pct: goalPct(goal.total, goal.goal),
    progress,
    step: goal.step,
    stepLabel: `+${formatGoalAmount(goal.step, languageTag)}`,
    tone: toneOf(done, partial),
    unit,
  };
}

function toneOf(done: boolean, partial: boolean): GoalRowUI["tone"] {
  if (done) {
    return "income";
  }

  return partial ? "warning" : "accent";
}
