// Spec 189 FR 4: the points of a task by its weight. Keep in step with the API table (`RoutinePoints.forWeight`).
export const ROUTINE_POINTS_BY_WEIGHT: Record<number, number> = {
  1: 5,
  2: 10,
  3: 20,
  4: 35,
  5: 50,
};

export function forWeight(weight: number): number | undefined {
  return ROUTINE_POINTS_BY_WEIGHT[weight];
}

// "Faltam N" of a reward the viewer cannot ask for yet; 0 when the available amount covers it.
export function pointsNeeded(points: number, available: number): number {
  return Math.max(0, points - available);
}

// What a reward is worth in medium tasks (the 20-point ones), at least 1 for any positive value: "80 points = 4 tasks".
export function rewardScale(points: number): number {
  if (!Number.isFinite(points) || points <= 0) {
    return 0;
  }

  return Math.max(1, Math.round(points / ROUTINE_POINTS_BY_WEIGHT[3]));
}
