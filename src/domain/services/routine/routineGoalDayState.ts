import { RoutineGoalDayStateValue } from "@domain/entities/routine/RoutineGoalEntities";

// Spec 191 FR 14: mirrors the back `GoalDayState`. A skip wins, then a reached goal; today and later are in progress; a
// past day with entries is partial, without entries empty (the client shows the 174/179 label).
export function routineGoalDayState(input: {
  done?: boolean;
  dueDate: string;
  goal: number;
  skipped: boolean;
  today: string;
  total: number;
}): RoutineGoalDayStateValue {
  const { done, dueDate, goal, skipped, today, total } = input;

  if (skipped) {
    return "SKIPPED";
  }

  if (done === true || total >= goal) {
    return "DONE";
  }

  if (dueDate >= today) {
    return "IN_PROGRESS";
  }

  return total > 0 ? "PARTIAL" : "EMPTY";
}
