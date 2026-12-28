import {
  RoutineExpenseGroupType,
  RoutineExpenseScope,
} from "@domain/entities/routine/RoutineExpenseEntities";

// Spec 187: only a plan row or a series row asks "this one, this and the next ones, or all"; a single row and a split
// are unlinked (or changed) at once, as a whole.
export function needsScope(item: {
  groupType: RoutineExpenseGroupType;
}): boolean {
  return (
    item.groupType === RoutineExpenseGroupType.INSTALLMENT_PLAN ||
    item.groupType === RoutineExpenseGroupType.RECURRENCE
  );
}

// The order of the 030 / 034 dialogs.
export function scopeOptions(
  groupType: RoutineExpenseGroupType,
): RoutineExpenseScope[] {
  return needsScope({ groupType })
    ? [
        RoutineExpenseScope.ONLY_THIS,
        RoutineExpenseScope.THIS_AND_NEXT,
        RoutineExpenseScope.ALL,
      ]
    : [];
}
