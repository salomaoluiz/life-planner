import BusinessError from "@domain/entities/errors/common/BusinessError";

// A 422 of the goal routes (spec 168 §7); `reason` is the API code when the message names one.
type GoalRefusedCode =
  | "GOAL_DEADLINE_INVALID"
  | "GOAL_NAME_TAKEN"
  | "GOAL_ORIGIN_INVALID"
  | "GOAL_ORIGIN_IS_SOURCE"
  | "GOAL_SOURCE_INVALID"
  | "GOAL_SOURCES_REQUIRED"
  | "UNKNOWN";

class GoalRefused extends BusinessError {
  reason: GoalRefusedCode;

  constructor(reason: GoalRefusedCode = "UNKNOWN") {
    super();
    this.name = "GoalRefused";
    this.reason = reason;
  }
}

export type { GoalRefusedCode };
export default GoalRefused;
