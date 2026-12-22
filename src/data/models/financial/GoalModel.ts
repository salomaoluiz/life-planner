import {
  GoalCurrentEntity,
  GoalDetailEntity,
  GoalDetailResponseEntity,
  GoalItemPanelEntity,
  GoalItemStatus,
  GoalListEntity,
  GoalMonthEntity,
  GoalPreviewEntity,
  GoalSourceEntity,
  GoalSourceKind,
  GoalSourceMode,
  GoalState,
  GoalSummaryEntity,
  OverlapEntity,
  PlanRowEntity,
  TripGoalCardEntity,
} from "@domain/entities/financial/GoalEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// API shape of `/v1/finance/goals` (spec 168 section 7); money stays in cents, months stay `YYYY-MM` strings.
class GoalModel {
  static detailFromJSON(data: Json): GoalDetailEntity {
    return {
      ...summaryFromJSON(data),
      notes: nullableString(data.notes),
      overlaps: overlaps(data.overlaps),
    };
  }

  static detailResponseFromJSON(data: Json): GoalDetailResponseEntity {
    return {
      goal: GoalModel.detailFromJSON((data.goal ?? {}) as Json),
      months: list(data.months).map((month) => monthFromJSON(month)),
      plan: planRows(data.plan),
    };
  }

  // The `goal` of an inbox item (the record panel).
  static itemPanelFromJSON(data: Json): GoalItemPanelEntity {
    return {
      cameIn: Number(data.cameIn ?? 0),
      color: nullableString(data.color),
      icon: nullableString(data.icon),
      id: String(data.id ?? ""),
      month: String(data.month ?? ""),
      name: String(data.name ?? ""),
      needed: Number(data.needed ?? 0),
      sources: list(data.sources).map((source) => ({
        id: String(source.id ?? ""),
        kind: source.kind as GoalSourceKind,
        name: String(source.name ?? ""),
      })),
    };
  }

  static listFromJSON(data: Json): GoalListEntity {
    const totals = (data.totals ?? {}) as Json;

    return {
      items: list(data.items).map((item) => summaryFromJSON(item)),
      totals: {
        cameInThisMonth: Number(totals.cameInThisMonth ?? 0),
        leftThisMonth: Number(totals.leftThisMonth ?? 0),
        neededThisMonth: Number(totals.neededThisMonth ?? 0),
        openItems: Number(totals.openItems ?? 0),
        saved: Number(totals.saved ?? 0),
        target: Number(totals.target ?? 0),
      },
      tripGoals: list(data.tripGoals).map((trip) => tripGoalFromJSON(trip)),
    };
  }

  static previewFromJSON(data: Json): GoalPreviewEntity {
    return {
      counted: list(data.counted).map((item) => ({
        archived: item.archived === true,
        counted: Number(item.counted ?? 0),
        id: String(item.id ?? ""),
        kind: item.kind as GoalSourceKind,
        name: String(item.name ?? ""),
        rateMissing: item.rateMissing === true,
        value: Number(item.value ?? 0),
      })),
      left: Number(data.left ?? 0),
      monthsLeft: Number(data.monthsLeft ?? 0),
      neededThisMonth: Number(data.neededThisMonth ?? 0),
      overlaps: overlaps(data.overlaps),
      plan: planRows(data.plan),
      saved: Number(data.saved ?? 0),
    };
  }
}

function currentFromJSON(data: Json): GoalCurrentEntity {
  const item = data.item as Json | null | undefined;

  return {
    cameIn: Number(data.cameIn ?? 0),
    item: item
      ? {
          id: String(item.id ?? ""),
          status: item.status as GoalItemStatus,
        }
      : null,
    left: Number(data.left ?? 0),
    month: String(data.month ?? ""),
    needed: Number(data.needed ?? 0),
    skipped: data.skipped === true,
  };
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

function monthFromJSON(data: Json): GoalMonthEntity {
  return {
    cameIn: Number(data.cameIn ?? 0),
    month: String(data.month ?? ""),
    needed: Number(data.needed ?? 0),
    skipped: data.skipped === true,
  };
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

function overlaps(value: unknown): OverlapEntity[] {
  return list(value).map((item) => ({
    ...(typeof item.goalId === "string" ? { goalId: item.goalId } : {}),
    name: String(item.name ?? ""),
    sourceId: String(item.sourceId ?? ""),
    sourceKind: item.sourceKind as GoalSourceKind,
    ...(typeof item.tripId === "string" ? { tripId: item.tripId } : {}),
  }));
}

function planRows(value: unknown): PlanRowEntity[] {
  return list(value).map((row) => ({
    amount: Number(row.amount ?? 0),
    month: String(row.month ?? ""),
    savedAfter: Number(row.savedAfter ?? 0),
  }));
}

function sourceFromJSON(data: Json): GoalSourceEntity {
  return {
    ...(typeof data.accountId === "string"
      ? { accountId: data.accountId }
      : {}),
    archived: data.archived === true,
    ...(typeof data.assetId === "string" ? { assetId: data.assetId } : {}),
    cameIn: Number(data.cameIn ?? 0),
    ...(typeof data.cap === "number" ? { cap: data.cap } : {}),
    counted: Number(data.counted ?? 0),
    id: String(data.id ?? ""),
    kind: data.kind as GoalSourceKind,
    ...(typeof data.mode === "string"
      ? { mode: data.mode as GoalSourceMode }
      : {}),
    name: String(data.name ?? ""),
    rateMissing: data.rateMissing === true,
    value: Number(data.value ?? 0),
  };
}

function summaryFromJSON(data: Json): GoalSummaryEntity {
  return {
    archived: data.archived === true,
    color: nullableString(data.color),
    current: data.current ? currentFromJSON(data.current as Json) : null,
    deadlineMonth: String(data.deadlineMonth ?? ""),
    ...(typeof data.doneMonth === "string"
      ? { doneMonth: data.doneMonth }
      : {}),
    icon: nullableString(data.icon),
    id: String(data.id ?? ""),
    itemDay: Number(data.itemDay ?? 1),
    left: Number(data.left ?? 0),
    monthsLeft: Number(data.monthsLeft ?? 0),
    name: String(data.name ?? ""),
    originAccountId: nullableString(data.originAccountId),
    owner: data.owner as OwnerType,
    ownerId: String(data.ownerId ?? ""),
    percentBp: Number(data.percentBp ?? 0),
    saved: Number(data.saved ?? 0),
    sources: list(data.sources).map((source) => sourceFromJSON(source)),
    state: data.state as GoalState,
    target: Number(data.target ?? 0),
  };
}

function tripGoalFromJSON(data: Json): TripGoalCardEntity {
  return {
    color: nullableString(data.color),
    deadline: String(data.deadline ?? ""),
    icon: nullableString(data.icon),
    percentBp: Number(data.percentBp ?? 0),
    perMonth: Number(data.perMonth ?? 0),
    saved: Number(data.saved ?? 0),
    state: data.state as TripGoalCardEntity["state"],
    target: Number(data.target ?? 0),
    tripId: String(data.tripId ?? ""),
    tripName: String(data.tripName ?? ""),
  };
}

export default GoalModel;
