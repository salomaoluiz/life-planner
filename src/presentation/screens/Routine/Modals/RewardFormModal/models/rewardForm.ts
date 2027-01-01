import {
  REWARD_DESCRIPTION_MAX,
  REWARD_NAME_MAX,
  REWARD_POINTS_MAX,
} from "@domain/entities/routine/RoutinePointsEntities";

export interface RewardFormErrors {
  name?: "routines.points.validation.name";
  points?: "routines.points.validation.points";
}

export interface RewardFormValues {
  description: string;
  name: string;
  points: string;
}

export function pointsValue(points: string): number {
  return points === "" ? 0 : Number(points);
}

export function toRewardInput(values: RewardFormValues) {
  const description = values.description.trim();

  return {
    description: description === "" ? undefined : description,
    name: values.name.trim(),
    points: pointsValue(values.points),
  };
}

// Spec 189 FR 12: name 1-60 (trimmed), points 1-100 000, description up to 200 (cut by the field).
export function validateReward(values: RewardFormValues): RewardFormErrors {
  const name = values.name.trim();
  const points = pointsValue(values.points);

  return {
    ...(name.length < 1 || name.length > REWARD_NAME_MAX
      ? { name: "routines.points.validation.name" as const }
      : {}),
    ...(!Number.isInteger(points) || points < 1 || points > REWARD_POINTS_MAX
      ? { points: "routines.points.validation.points" as const }
      : {}),
  };
}

export const REWARD_FORM_LIMITS = {
  description: REWARD_DESCRIPTION_MAX,
  name: REWARD_NAME_MAX,
} as const;
