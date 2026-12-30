import { RoutineTurnRow } from "@domain/entities/routine/RoutineEntities";

// The "computed" owner of a date: the one before the override, or the owner itself when there is no override.
export function computedOwner(row: RoutineTurnRow | undefined): null | string {
  if (!row) {
    return null;
  }

  return row.override ? row.override.previousUserId : row.ownerUserId;
}

// The week load a member would carry: the planned points plus (receiver) or minus (current owner) the weight.
export function loadAfter(
  planned: number,
  weight: number,
  role: "current" | "other",
): number {
  return role === "current" ? planned - weight : planned + weight;
}

// The next due dates after `date` with their owner ("Mon 28 stays Ana's"), at most `count`.
export function nextOwners(
  rows: RoutineTurnRow[],
  date: string,
  count: number,
): RoutineTurnRow[] {
  return rows
    .filter((row) => row.dueDate > date && row.ownerUserId !== null)
    .slice(0, count);
}
