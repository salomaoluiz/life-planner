import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 176 FR 10: `409 TASK_ASSIGNEES_CHANGED`, a suggestion was applied on a task whose assignees changed meanwhile
// (nothing was written). Distinct from RoutineRefused: the screen refetches instead of showing a form error.
class RoutineStale extends BusinessError {
  readonly routineCode: string;

  constructor(code = "TASK_ASSIGNEES_CHANGED") {
    super();
    this.routineCode = code;
    this.name = "RoutineStale";
  }
}

export default RoutineStale;
