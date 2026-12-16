import {
  SavingsGoal,
  SavingsGoalState,
  SavingsSource,
  SavingsSourceKind,
} from "@domain/entities/travel/TripSavingsEntities";

const CENTS_PER_REAL = 100;
const BP_PER_PERCENT = 100;
const MAX_SOURCES = 10;

export interface SavingsFormSource {
  cap: null | number;
  detail: string;
  id: string;
  kind: SavingsSourceKind;
  name: string;
  rateMissing: boolean;
  // BRL cents shown now (the stored figure of the last read or the candidate value).
  value: number;
}

export interface SavingsFormState {
  deadline: string;
  followBudget: boolean;
  sources: SavingsFormSource[];
  targetCents: number;
}

export interface SavingsPreview {
  alreadyPaid: number;
  left: number;
  monthsLeft: number;
  perMonth: number;
  planOnly: boolean;
  saved: number;
  target: number;
}

type SavingsFormProblem = "deadline" | "sources" | "target";

// The stacked bar of FR 20: paid, saved and left as shares of the target (the bar never passes 100%).
function barShares(
  goal: Pick<SavingsGoal, "alreadyPaid" | "saved" | "target">,
) {
  if (goal.target <= 0) {
    return { leftPct: 100, paidPct: 0, savedPct: 0 };
  }

  const paidPct = Math.min(100, (goal.alreadyPaid / goal.target) * 100);
  const savedPct = Math.min(100 - paidPct, (goal.saved / goal.target) * 100);

  return { leftPct: Math.max(0, 100 - paidPct - savedPct), paidPct, savedPct };
}

// What one source counts: nothing without a rate, never negative, then the cap.
function countedValue(source: SavingsFormSource): number {
  const value = source.rateMissing ? 0 : Math.max(0, source.value);

  return source.cap === null ? value : Math.min(value, source.cap);
}

function dayBefore(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const moved = new Date(Date.UTC(year, month - 1, date - 1));

  return moved.toISOString().slice(0, 10);
}

// Spec 161 FR 2, 4: starts from the stored goal; a new goal follows the budget (when there is one) and its deadline is
// the day before the departure.
function formFromGoal(
  goal: null | SavingsGoal,
  defaults: { budgetTotal: null | number; startDate: string },
): SavingsFormState {
  if (!goal) {
    return {
      deadline: dayBefore(defaults.startDate),
      followBudget: defaults.budgetTotal !== null,
      sources: [],
      targetCents: 0,
    };
  }

  return {
    deadline: goal.deadline,
    followBudget: goal.followBudget,
    sources: goal.sources.map(sourceToForm),
    targetCents: goal.followBudget ? 0 : goal.target,
  };
}

function formProblem(
  form: SavingsFormState,
  startDate: string,
  budgetTotal: null | number,
): SavingsFormProblem | undefined {
  if (form.followBudget ? budgetTotal === null : form.targetCents <= 0) {
    return "target";
  }
  if (!form.deadline || form.deadline > startDate) {
    return "deadline";
  }

  return form.sources.length > MAX_SOURCES ? "sources" : undefined;
}

// Months from the month of `today` to the month of `deadline`, both counted, at least 1.
function monthsLeftBetween(today: string, deadline: string): number {
  const months =
    (Number(deadline.slice(0, 4)) - Number(today.slice(0, 4))) * 12 +
    Number(deadline.slice(5, 7)) -
    Number(today.slice(5, 7)) +
    1;

  return Math.max(1, months);
}

// Shown uncapped in text ("104%").
function percentOf(bp: number): number {
  return Math.round(bp / BP_PER_PERCENT);
}

// The same arithmetic the server does (FR 10, 11), so the preview of the form matches the saved plan.
function previewOf(
  form: SavingsFormState,
  base: { alreadyPaid: number; budgetTotal: null | number; today: string },
): SavingsPreview {
  const target = form.followBudget ? (base.budgetTotal ?? 0) : form.targetCents;
  const saved = form.sources.reduce(
    (sum, source) => sum + countedValue(source),
    0,
  );
  const left = Math.max(0, target - base.alreadyPaid - saved);
  const monthsLeft = monthsLeftBetween(base.today, form.deadline);

  return {
    alreadyPaid: base.alreadyPaid,
    left,
    monthsLeft,
    perMonth:
      left <= 0
        ? 0
        : Math.ceil(left / monthsLeft / CENTS_PER_REAL) * CENTS_PER_REAL,
    planOnly: form.sources.length === 0,
    saved,
    target,
  };
}

function sourceToForm(source: SavingsSource): SavingsFormSource {
  return {
    cap: source.cap,
    detail: source.assetClass ?? source.accountType ?? "",
    id: source.accountId ?? source.assetId ?? source.id,
    kind: source.kind,
    name: source.name,
    rateMissing: source.rateMissing,
    value: source.value,
  };
}

// "Behind" is the only state that warns; the state is always text, never only a color.
function stateTone(state: SavingsGoalState): "accent" | "neutral" | "warning" {
  if (state === "BEHIND") {
    return "warning";
  }

  return state === "ON_TRACK" || state === "DONE" ? "accent" : "neutral";
}

function toSaveSources(form: SavingsFormState) {
  return form.sources.map((source) => ({
    capAmount: source.cap,
    id: source.id,
    kind: source.kind,
  }));
}

export {
  barShares,
  countedValue,
  dayBefore,
  formFromGoal,
  formProblem,
  MAX_SOURCES,
  monthsLeftBetween,
  percentOf,
  previewOf,
  stateTone,
  toSaveSources,
};
export type { SavingsFormProblem };
