import {
  ROUTINE_GOAL_UNITS,
  RoutineGoalUnit,
} from "@domain/entities/routine/RoutineGoalEntities";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

export interface GoalUnitLike {
  unit: RoutineGoalUnit;
  unitLabel?: string;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// "Copos aceitam só inteiros": the unit name starts the sentence.
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

// "+1 copo" / "+2 copos": the unit word agrees with the amount; a custom unit is the label the person typed.
export function goalUnitText(
  t: Translate,
  goal: GoalUnitLike,
  amount: number,
): string {
  if (goal.unit === "CUSTOM") {
    return goal.unitLabel ?? "";
  }

  return t(
    pluralKey(`routines.goal.unit.${goal.unit}`, amount) as TranslationKeys,
  );
}

export const GOAL_UNIT_CHOICES: RoutineGoalUnit[] = [...ROUTINE_GOAL_UNITS];

// "5 de 8 copos": the progress line read as text (never colour only).
export function goalProgressText(
  t: Translate,
  locale: string,
  goal: GoalUnitLike & { goal: number; total: number },
): string {
  return t("routines.goal.progress", {
    goal: formatGoalAmount(goal.goal, locale),
    total: formatGoalAmount(goal.total, locale),
    unit: goalUnitText(t, goal, goal.goal),
  });
}
