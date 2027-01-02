import { RoutineGoalUnit } from "@domain/entities/routine/RoutineGoalEntities";

// Spec 191: in step with the back fixtures (`GoalAmount/fixtures.ts`): the same cases answer the same way on both sides.
export const GOAL_PARSE_CASES: {
  unit: RoutineGoalUnit;
  value: number | string;
  want: { ok: false; reason: "RANGE" | "SCALE" } | { ok: true; value: number };
}[] = [
  { unit: "GLASSES", value: 8, want: { ok: true, value: 8 } },
  { unit: "GLASSES", value: 1.5, want: { ok: false, reason: "SCALE" } },
  { unit: "KM", value: 1.5, want: { ok: true, value: 1.5 } },
  { unit: "KM", value: 0.005, want: { ok: false, reason: "SCALE" } },
  { unit: "KM", value: 100000.01, want: { ok: false, reason: "RANGE" } },
  { unit: "KM", value: 0, want: { ok: false, reason: "RANGE" } },
  { unit: "KM", value: "2.5", want: { ok: true, value: 2.5 } },
  { unit: "PAGES", value: 100000, want: { ok: true, value: 100000 } },
];
