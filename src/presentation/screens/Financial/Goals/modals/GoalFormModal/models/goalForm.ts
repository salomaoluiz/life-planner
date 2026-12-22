import { GoalDetailEntity } from "@domain/entities/financial/GoalEntity";
import {
  GoalFormParams,
  GoalSourceParams,
} from "@domain/repositories/financial";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  DEFAULT_GOAL_COLOR,
  DEFAULT_GOAL_ICON,
} from "@screens/Financial/Goals/models/goalFormat";

type GoalFormErrors = Partial<
  Record<"day" | "deadline" | "name" | "sources" | "target", TranslationKeys>
>;

interface GoalFormState {
  deadlineText: string;
  icon: string;
  itemDayText: string;
  name: string;
  notes: string;
  originAccountId: string;
  ownerId: string;
  sources: SourceState[];
  targetCents: number;
  tint: string;
}

interface SourceState {
  accountId?: string;
  assetId?: string;
  // 0 = no cap.
  capCents: number;
  key: string;
  kind: "ACCOUNT" | "ASSET";
  // Accounts only: CHECKING defaults to SINCE_START, the other types to WHOLE_BALANCE (spec 168 FR 4).
  mode: "SINCE_START" | "WHOLE_BALANCE";
}

const MAX_NAME = 60;
const MAX_NOTES = 1000;
const MAX_SOURCES = 10;
// R$ 100.000.000,00 in cents (spec 168 FR 1).
const MAX_TARGET = 10000000000;
const MAX_YEARS_AHEAD = 30;

function addSource(state: GoalFormState, source: SourceState): GoalFormState {
  return state.sources.length >= MAX_SOURCES
    ? state
    : { ...state, sources: [...state.sources, source] };
}

function createInitialState(params: {
  originAccountId?: string;
  ownerId: string;
}): GoalFormState {
  return {
    deadlineText: "",
    icon: DEFAULT_GOAL_ICON,
    itemDayText: "1",
    name: "",
    notes: "",
    originAccountId: params.originAccountId ?? "",
    ownerId: params.ownerId,
    sources: [],
    targetCents: 0,
    tint: DEFAULT_GOAL_COLOR,
  };
}

function isSameState(a: GoalFormState, b: GoalFormState): boolean {
  return JSON.stringify(toComparable(a)) === JSON.stringify(toComparable(b));
}

function monthIndex(month: string): number {
  const [year, value] = month.split("-").map(Number);

  return year * 12 + (value - 1);
}

function newSourceKey(): string {
  return `source-${Math.random().toString(36).slice(2, 9)}`;
}

function sourceFromAccount(account: {
  id: string;
  type?: string;
}): SourceState {
  return {
    accountId: account.id,
    capCents: 0,
    key: newSourceKey(),
    kind: "ACCOUNT",
    mode: account.type === "CHECKING" ? "SINCE_START" : "WHOLE_BALANCE",
  };
}

function sourceFromAsset(assetId: string): SourceState {
  return {
    assetId,
    capCents: 0,
    key: newSourceKey(),
    kind: "ASSET",
    mode: "WHOLE_BALANCE",
  };
}

function stateFromDetail(goal: GoalDetailEntity): GoalFormState {
  return {
    deadlineText: goal.deadlineMonth,
    icon: goal.icon ?? DEFAULT_GOAL_ICON,
    itemDayText: String(goal.itemDay),
    name: goal.name,
    notes: goal.notes ?? "",
    originAccountId: goal.originAccountId ?? "",
    ownerId: goal.ownerId,
    sources: goal.sources.map((source) => ({
      accountId: source.accountId,
      assetId: source.assetId,
      capCents: source.cap ?? 0,
      key: source.id,
      kind: source.kind,
      mode: source.mode ?? "WHOLE_BALANCE",
    })),
    targetCents: goal.target,
    tint: goal.color ?? DEFAULT_GOAL_COLOR,
  };
}

function toComparable(state: GoalFormState) {
  return {
    ...state,
    sources: state.sources.map((source) => ({
      accountId: source.accountId,
      assetId: source.assetId,
      capCents: source.capCents,
      mode: source.mode,
    })),
  };
}

// The fields create, preview and edit send.
function toFormParams(state: GoalFormState): GoalFormParams {
  return {
    deadlineMonth: state.deadlineText,
    icon: state.icon,
    itemDay: Number(state.itemDayText),
    name: state.name.trim(),
    notes: state.notes.trim() === "" ? null : state.notes.trim(),
    originAccountId: state.originAccountId || null,
    sources: state.sources.map((source) => toSourceParams(source)),
    target: state.targetCents,
    tint: state.tint,
  };
}

function toSourceParams(source: SourceState): GoalSourceParams {
  return {
    ...(source.kind === "ACCOUNT"
      ? { accountId: source.accountId, mode: source.mode }
      : { assetId: source.assetId }),
    cap: source.capCents > 0 ? source.capCents : null,
    kind: source.kind,
  };
}

// `today` is `YYYY-MM-DD`: the deadline is this month or later and at most 30 years ahead (spec 168 FR 1).
function validate(state: GoalFormState, today: string): GoalFormErrors {
  const errors: GoalFormErrors = {};
  const day = Number(state.itemDayText);

  if (state.name.trim() === "" || state.name.trim().length > MAX_NAME) {
    errors.name = "financial.goals.form.errorName";
  }
  if (state.targetCents < 1 || state.targetCents > MAX_TARGET) {
    errors.target = "financial.goals.form.errorTarget";
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(state.deadlineText)) {
    errors.deadline = "financial.goals.form.errorDeadline";
  } else {
    const current = monthIndex(today.slice(0, 7));
    const deadline = monthIndex(state.deadlineText);

    if (deadline < current || deadline > current + MAX_YEARS_AHEAD * 12) {
      errors.deadline = "financial.goals.form.errorDeadline";
    }
  }
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    errors.day = "financial.goals.form.errorDay";
  }
  if (state.sources.length < 1 || state.sources.length > MAX_SOURCES) {
    errors.sources = "financial.goals.form.errorSources";
  } else if (
    state.originAccountId &&
    state.sources.some((source) => source.accountId === state.originAccountId)
  ) {
    errors.sources = "financial.goals.errors.originIsSource";
  }

  return errors;
}

export {
  addSource,
  createInitialState,
  isSameState,
  MAX_NAME,
  MAX_NOTES,
  MAX_SOURCES,
  newSourceKey,
  sourceFromAccount,
  sourceFromAsset,
  stateFromDetail,
  toFormParams,
  validate,
};
export type { GoalFormErrors, GoalFormState, SourceState };
