import { OwnerType } from "@domain/entities/user/OwnerEntity";

interface GoalCurrentEntity {
  cameIn: number;
  item: null | { id: string; status: GoalItemStatus };
  left: number;
  month: string;
  needed: number;
  skipped: boolean;
}

interface GoalDetailEntity extends GoalSummaryEntity {
  notes: null | string;
  overlaps: OverlapEntity[];
}
interface GoalDetailResponseEntity {
  goal: GoalDetailEntity;
  months: GoalMonthEntity[];
  plan: PlanRowEntity[];
}
// The panel of a GOAL inbox item (spec 168 §7): the goal, the month and the sources the user can pick in the record modal.
interface GoalItemPanelEntity {
  cameIn: number;
  color: null | string;
  icon: null | string;
  id: string;
  month: string;
  name: string;
  needed: number;
  sources: { id: string; kind: GoalSourceKind; name: string }[];
}
type GoalItemStatus = "DISCARDED" | "OPEN" | "RECORDED";

interface GoalListEntity {
  items: GoalSummaryEntity[];
  totals: GoalTotalsEntity;
  tripGoals: TripGoalCardEntity[];
}

interface GoalMonthEntity {
  cameIn: number;
  month: string;
  needed: number;
  skipped: boolean;
}

interface GoalPreviewCountedEntity {
  archived: boolean;
  counted: number;
  id: string;
  kind: GoalSourceKind;
  name: string;
  rateMissing: boolean;
  value: number;
}

interface GoalPreviewEntity {
  counted: GoalPreviewCountedEntity[];
  left: number;
  monthsLeft: number;
  neededThisMonth: number;
  overlaps: OverlapEntity[];
  plan: PlanRowEntity[];
  saved: number;
}

interface GoalSourceEntity {
  accountId?: string;
  archived: boolean;
  assetId?: string;
  cameIn: number;
  cap?: null | number;
  counted: number;
  id: string;
  kind: GoalSourceKind;
  mode?: GoalSourceMode;
  name: string;
  rateMissing: boolean;
  value: number;
}

type GoalSourceKind = "ACCOUNT" | "ASSET";

type GoalSourceMode = "SINCE_START" | "WHOLE_BALANCE";

// Spec 168: savings goals. Same enum values as the API; money in integer cents, months `YYYY-MM`.
type GoalState =
  | "AHEAD"
  | "BEHIND"
  | "DONE"
  | "NO_SOURCE"
  | "ON_TRACK"
  | "OVERDUE";

interface GoalSummaryEntity {
  archived: boolean;
  color: null | string;
  current: GoalCurrentEntity | null;
  deadlineMonth: string;
  doneMonth?: string;
  icon: null | string;
  id: string;
  itemDay: number;
  left: number;
  monthsLeft: number;
  name: string;
  originAccountId: null | string;
  owner: OwnerType;
  ownerId: string;
  percentBp: number;
  saved: number;
  sources: GoalSourceEntity[];
  state: GoalState;
  target: number;
}

interface GoalTotalsEntity {
  cameInThisMonth: number;
  leftThisMonth: number;
  neededThisMonth: number;
  openItems: number;
  saved: number;
  target: number;
}

interface OverlapEntity {
  goalId?: string;
  name: string;
  sourceId: string;
  sourceKind: GoalSourceKind;
  tripId?: string;
}

interface PlanRowEntity {
  amount: number;
  month: string;
  savedAfter: number;
}

interface TripGoalCardEntity {
  color: null | string;
  deadline: string;
  icon: null | string;
  percentBp: number;
  perMonth: number;
  saved: number;
  state: TripGoalState;
  target: number;
  tripId: string;
  tripName: string;
}

type TripGoalState = "BEHIND" | "DONE" | "ON_TRACK" | "PLAN_ONLY";

export type {
  GoalCurrentEntity,
  GoalDetailEntity,
  GoalDetailResponseEntity,
  GoalItemPanelEntity,
  GoalItemStatus,
  GoalListEntity,
  GoalMonthEntity,
  GoalPreviewCountedEntity,
  GoalPreviewEntity,
  GoalSourceEntity,
  GoalSourceKind,
  GoalSourceMode,
  GoalState,
  GoalSummaryEntity,
  GoalTotalsEntity,
  OverlapEntity,
  PlanRowEntity,
  TripGoalCardEntity,
  TripGoalState,
};
