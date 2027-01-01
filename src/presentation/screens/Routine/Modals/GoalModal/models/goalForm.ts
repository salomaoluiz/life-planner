import {
  GOAL_POINTS_MAX,
  GOAL_REWARD_MAX,
} from "@domain/entities/routine/RoutinePointsEntities";

export interface GoalFormErrors {
  points?: "routines.points.validation.goalPoints";
  reward?: "routines.points.validation.goalReward";
}

export interface GoalFormValues {
  points: string;
  reward: string;
}

// Spec 189 FR 18: points 1-1 000 000 and a reward text of 1-80 characters (trimmed).
export function validateGoal(values: GoalFormValues): GoalFormErrors {
  const points = values.points === "" ? 0 : Number(values.points);
  const reward = values.reward.trim();

  return {
    ...(!Number.isInteger(points) || points < 1 || points > GOAL_POINTS_MAX
      ? { points: "routines.points.validation.goalPoints" as const }
      : {}),
    ...(reward.length < 1 || reward.length > GOAL_REWARD_MAX
      ? { reward: "routines.points.validation.goalReward" as const }
      : {}),
  };
}

export const GOAL_FORM_LIMITS = { reward: GOAL_REWARD_MAX } as const;
