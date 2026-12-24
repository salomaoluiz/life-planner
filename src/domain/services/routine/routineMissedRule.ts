import { RoutineFrequencyKind } from "@domain/entities/routine/RoutineEntities";

// Spec 179 FR 1 and 24: client mirror of the API missed rule. The API sends `missedOn` on every unmarked INTERVAL
// occurrence, so the client only compares days (this is what flips an item at midnight without a reload).
export function routineIsMissed(input: {
  clock: { today: string };
  frequencyKind: RoutineFrequencyKind;
  mark: null | unknown;
  missedOn: null | string;
}): boolean {
  return (
    input.mark === null &&
    input.frequencyKind === "INTERVAL" &&
    input.missedOn !== null &&
    input.clock.today >= input.missedOn
  );
}

// The deadline copy of an overdue item: when it turns missed and why ("DAYS" = 7 days, "NEXT" = the next due date).
export function routineMissedDeadline(item: {
  frequencyKind: RoutineFrequencyKind;
  missedBy: "DAYS_LIMIT" | "NEXT_OCCURRENCE" | null;
  missedOn: null | string;
}): { date: null | string; kind: "DAYS" | "NEXT" | "ONCE" } {
  if (item.frequencyKind !== "INTERVAL" || item.missedOn === null) {
    return { date: null, kind: "ONCE" };
  }

  return {
    date: item.missedOn,
    kind: item.missedBy === "NEXT_OCCURRENCE" ? "NEXT" : "DAYS",
  };
}
