import { formatAmount } from "@components/AmountText/formatAmount";
import {
  GoalDetailEntity,
  GoalSourceEntity,
  GoalState,
  GoalSummaryEntity,
  TripGoalState,
} from "@domain/entities/financial/GoalEntity";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { TranslationKeys } from "@presentation/i18n/types";

type PillTone = "accent" | "expense" | "income" | "neutral" | "warning";

// What the pill of a goal and of a trip goal say (spec 168 FR 12 and 22).
const STATE_KEYS: Record<GoalState, TranslationKeys> = {
  AHEAD: "financial.goals.state.ahead",
  BEHIND: "financial.goals.state.behind",
  DONE: "financial.goals.state.done",
  NO_SOURCE: "financial.goals.state.noSource",
  ON_TRACK: "financial.goals.state.onTrack",
  OVERDUE: "financial.goals.state.overdue",
};

const STATE_TONES: Record<GoalState, PillTone> = {
  AHEAD: "income",
  BEHIND: "warning",
  DONE: "income",
  NO_SOURCE: "neutral",
  ON_TRACK: "accent",
  OVERDUE: "expense",
};

const TRIP_STATE_KEYS: Record<TripGoalState, TranslationKeys> = {
  BEHIND: "financial.goals.tripState.behind",
  DONE: "financial.goals.tripState.done",
  ON_TRACK: "financial.goals.tripState.onTrack",
  PLAN_ONLY: "financial.goals.tripState.planOnly",
};

const TRIP_STATE_TONES: Record<TripGoalState, PillTone> = {
  BEHIND: "warning",
  DONE: "income",
  ON_TRACK: "accent",
  PLAN_ONLY: "neutral",
};

// The icons the goal form offers (the 058 catalog names) and the default of a new goal.
const GOAL_ICONS = [
  "piggy-bank-outline",
  "shield-outline",
  "printer",
  "laptop",
  "school",
  "airplane",
  "car",
  "home",
  "bicycle",
  "gift",
  "heart",
  "cash",
];
const DEFAULT_GOAL_ICON = "piggy-bank-outline";
const DEFAULT_GOAL_COLOR = CATEGORY_COLORS[0].value;

interface MonthLine {
  action?: MonthLineAction;
  key: TranslationKeys;
  params: Record<string, number | string>;
}

type MonthLineAction = "archive" | "changeDeadline";

// The deadline text of a card: "Deadline dez. de 2027 · 13 months".
function deadlineParams(
  goal: Pick<GoalDetailEntity, "deadlineMonth" | "monthsLeft">,
  languageTag: string,
) {
  return {
    count: goal.monthsLeft,
    month: shortMonthText(goal.deadlineMonth, languageTag),
  };
}

function formatMoney(cents: number, languageTag: string): string {
  return formatAmount(cents, languageTag, "BRL");
}

function goalDetailPath(id: string): string {
  return `/financial/goals/detail/${id}`;
}

// The sources of a goal in one line: "Savings + Treasury".
function goalSourcesLine(sources: GoalSourceEntity[]): string {
  return sources.map((source) => source.name).join(" + ");
}

// The day of the month item: "5 de dez." (a short month uses its last day).
function itemDateText(month: string, itemDay: number, languageTag: string) {
  const [year, value] = month.split("-").map(Number);
  const last = new Date(year, value, 0).getDate();

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
  }).format(new Date(year, value - 1, Math.min(itemDay, last)));
}

// The month of the card's last line (spec 168 FR 25): what is left, what is saved, the overdue note or the done one.
function monthLine(
  goal: GoalSummaryEntity,
  languageTag: string,
  today: string,
): MonthLine | undefined {
  if (goal.state === "DONE") {
    return {
      action: "archive",
      key: "financial.goals.doneIn",
      params: {
        month: shortMonthText(goal.doneMonth ?? today.slice(0, 7), languageTag),
      },
    };
  }
  if (goal.state === "OVERDUE") {
    return {
      action: "changeDeadline",
      key: "financial.goals.overdueLeft",
      params: {
        amount: formatMoney(goal.left, languageTag),
        month: shortMonthText(goal.deadlineMonth, languageTag),
      },
    };
  }
  const current = goal.current;

  if (goal.state === "NO_SOURCE" || !current) {
    return undefined;
  }
  const month = monthText(current.month, languageTag);

  if (current.skipped) {
    return { key: "financial.goals.monthSkipped", params: { month } };
  }
  if (current.left > 0) {
    return {
      key: "financial.goals.saveThisMonth",
      params: { amount: formatMoney(current.left, languageTag) },
    };
  }

  return {
    key: "financial.goals.monthDoneAmounts",
    params: {
      came: formatMoney(current.cameIn, languageTag),
      month,
      needed: formatMoney(current.needed, languageTag),
    },
  };
}

// Months of the plan `from` to `to`, both `YYYY-MM`, inclusive.
function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth] = from.split("-").map(Number);
  const [toYear, toMonth] = to.split("-").map(Number);

  return Math.max(0, (toYear - fromYear) * 12 + (toMonth - fromMonth) + 1);
}

function monthText(
  month: string,
  languageTag: string,
  withYear = false,
): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(new Date(year, value - 1, 1));
}

// "2027-01" for "2026-12".
function nextMonthOf(month: string): string {
  const [year, value] = month.split("-").map(Number);
  const next = new Date(year, value, 1);

  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
}

function percentText(percentBp: number): string {
  return `${Math.round(percentBp / 100)}%`;
}

function shortMonthText(month: string, languageTag: string): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "short",
    year: "numeric",
  }).format(new Date(year, value - 1, 1));
}

// The line under the amount of a source: `Account · whole balance · cap R$ 10.000,00`.
function sourceKindKey(source: GoalSourceEntity): TranslationKeys {
  return source.kind === "ACCOUNT"
    ? "financial.goals.detail.source.account"
    : "financial.goals.detail.source.asset";
}

function sourceModeKey(source: GoalSourceEntity): TranslationKeys | undefined {
  if (source.kind !== "ACCOUNT" || !source.mode) {
    return undefined;
  }

  return source.mode === "SINCE_START"
    ? "financial.goals.mode.sinceStart"
    : "financial.goals.mode.whole";
}

export {
  deadlineParams,
  DEFAULT_GOAL_COLOR,
  DEFAULT_GOAL_ICON,
  formatMoney,
  GOAL_ICONS,
  goalDetailPath,
  goalSourcesLine,
  itemDateText,
  monthLine,
  monthsBetween,
  monthText,
  nextMonthOf,
  percentText,
  shortMonthText,
  sourceKindKey,
  sourceModeKey,
  STATE_KEYS,
  STATE_TONES,
  TRIP_STATE_KEYS,
  TRIP_STATE_TONES,
};
export type { MonthLine, MonthLineAction, PillTone };
