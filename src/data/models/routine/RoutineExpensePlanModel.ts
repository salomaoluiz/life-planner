import {
  EXPENSE_PLAN_ENDED_REASONS,
  ExpensePlanEndedReason,
  RoutineExpensePlan,
  RoutineExpensePlanSummary,
  RoutineMarkExpense,
} from "@domain/entities/routine/RoutineExpensePlanEntities";

type Json = Record<string, unknown>;

// Spec 188 section 7: tolerant parsing. A payload without a plan (an older API) or a malformed one reads as no plan;
// an unknown ended reason reads as none.
class RoutineExpensePlanModel {
  static toMarkExpense(data: unknown): RoutineMarkExpense | undefined {
    const value = (data ?? null) as Json | null;

    if (
      value === null ||
      typeof value.rowId !== "string" ||
      !Number.isFinite(Number(value.value))
    ) {
      return undefined;
    }

    return {
      currency: String(value.currency ?? ""),
      date: String(value.date ?? ""),
      rowId: value.rowId,
      value: Number(value.value),
    };
  }

  static toPlan(data: unknown): null | RoutineExpensePlan {
    const value = (data ?? null) as Json | null;

    if (
      value === null ||
      typeof value.recurrenceId !== "string" ||
      !Number.isFinite(Number(value.value))
    ) {
      return null;
    }

    const reason = value.endedReason as ExpensePlanEndedReason;

    return {
      accountId: str(value.accountId),
      categoryId: String(value.categoryId ?? ""),
      creditCardId: str(value.creditCardId),
      currency: String(value.currency ?? ""),
      description: String(value.description ?? ""),
      endedReason: EXPENSE_PLAN_ENDED_REASONS.includes(reason) ? reason : null,
      nextDate: str(value.nextDate),
      notes: str(value.notes),
      recurrenceId: value.recurrenceId,
      status: value.status === "ENDED" ? "ENDED" : "ACTIVE",
      tagIds: Array.isArray(value.tagIds) ? value.tagIds.map(String) : [],
      value: Number(value.value),
    };
  }

  static toSummary(data: unknown): null | RoutineExpensePlanSummary {
    const value = (data ?? null) as Json | null;

    if (value === null || !Number.isFinite(Number(value.value))) {
      return null;
    }

    return {
      currency: String(value.currency ?? ""),
      status: value.status === "ENDED" ? "ENDED" : "ACTIVE",
      value: Number(value.value),
    };
  }
}

function str(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default RoutineExpensePlanModel;
