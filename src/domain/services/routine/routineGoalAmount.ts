import {
  ROUTINE_GOAL_CHIP_MULTIPLIERS,
  ROUTINE_GOAL_MAX_AMOUNT,
  ROUTINE_GOAL_UNIT_LABEL_MAX,
  RoutineGoalUnit,
} from "@domain/entities/routine/RoutineGoalEntities";

// Spec 191 FR 1: mirrors the back service `GoalAmount` (the same cases answer the same way, see `routineGoalFixtures`).
// Whole numbers for glasses, ml, pages, steps and times; up to 2 decimals for the others.
const INTEGER_UNITS: ReadonlySet<RoutineGoalUnit> = new Set([
  "GLASSES",
  "ML",
  "PAGES",
  "STEPS",
  "TIMES",
]);

export type GoalAmountParse =
  | { ok: false; reason: "RANGE" | "SCALE" }
  | { ok: true; value: number };

// The number with the locale's decimal separator and no trailing zeros (8, 2.5 / 2,5).
export function formatGoalAmount(value: number, locale: string): string {
  const text = String(Math.round(value * 100) / 100);

  return locale.toLowerCase().startsWith("pt") ? text.replace(".", ",") : text;
}

// `step x [1, 2, 3, 5]`, in hundredths so 0.5 x 3 is exactly 1.5.
export function goalChips(step: number): number[] {
  const cents = Math.round(step * 100);

  return ROUTINE_GOAL_CHIP_MULTIPLIERS.map(
    (multiplier) => (cents * multiplier) / 100,
  );
}

export function goalScaleFor(unit: RoutineGoalUnit): 0 | 2 {
  return INTEGER_UNITS.has(unit) ? 0 : 2;
}

// CUSTOM needs a trimmed label of 1-20 characters; the other units ignore it.
export function isGoalLabelValid(
  unit: RoutineGoalUnit,
  label: string | undefined,
): boolean {
  if (unit !== "CUSTOM") {
    return true;
  }

  const length = [...(label ?? "").trim()].length;

  return length >= 1 && length <= ROUTINE_GOAL_UNIT_LABEL_MAX;
}

// "2.5" and "2,5" both read as 2.5; an empty or non numeric text is a RANGE refusal (nothing to send).
export function parseGoalAmount(
  value: number | string,
  unit: RoutineGoalUnit,
): GoalAmountParse {
  const text = (typeof value === "number" ? String(value) : value)
    .trim()
    .replace(",", ".");
  const cents = toCents(text);

  if (cents === null) {
    return { ok: false, reason: "RANGE" };
  }

  if (Number.isNaN(cents)) {
    return { ok: false, reason: "SCALE" };
  }

  if (cents <= 0 || cents > ROUTINE_GOAL_MAX_AMOUNT * 100) {
    return { ok: false, reason: "RANGE" };
  }

  if (goalScaleFor(unit) === 0 && cents % 100 !== 0) {
    return { ok: false, reason: "SCALE" };
  }

  return { ok: true, value: cents / 100 };
}

// Hundredths, so 0.1 + 0.2 never drifts. Up to 2 decimals cannot be kept as a float: the value is read through its text.
function toCents(text: string): null | number {
  if (!/^\d+(\.\d+)?$/.test(text)) {
    return null;
  }

  const [whole, fraction = ""] = text.split(".");

  if (fraction.replace(/0+$/, "").length > 2) {
    return Number.NaN;
  }

  return Number(whole) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
}
