import { RoutineExpenseCandidate } from "@domain/entities/routine/RoutineExpenseEntities";

export interface ExpenseSelectionTotal {
  cents: number;
  count: number;
  // Rows in another currency are not summed (the UI says "approx.").
  foreignCount: number;
}

// Spec 187: the key of a candidate group in the selection (a plan and a split can share an id space of their own).
export function candidateKey(
  candidate: Pick<RoutineExpenseCandidate, "groupId" | "groupType">,
): string {
  return `${candidate.groupType}:${candidate.groupId}`;
}

// BRL rows only: an EXPENSE adds, an INCOME (a refund) subtracts; the count includes every selected row.
export function selectionTotal(
  selected: RoutineExpenseCandidate[],
): ExpenseSelectionTotal {
  return selected.reduce<ExpenseSelectionTotal>(
    (total, candidate) => {
      if (candidate.currency !== "BRL") {
        return {
          ...total,
          count: total.count + 1,
          foreignCount: total.foreignCount + 1,
        };
      }
      const signed =
        candidate.kind === "INCOME" ? -candidate.value : candidate.value;

      return { ...total, cents: total.cents + signed, count: total.count + 1 };
    },
    { cents: 0, count: 0, foreignCount: 0 },
  );
}

export function toggle(selectedIds: string[], key: string): string[] {
  return selectedIds.includes(key)
    ? selectedIds.filter((id) => id !== key)
    : [...selectedIds, key];
}
