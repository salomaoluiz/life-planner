import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 173 section 7: a routine or task rule answers 422 with a code (`ROUTINE_NAME_TAKEN`, `TASK_LIMIT`, ...).
class RoutineRefused extends BusinessError {
  readonly details: Record<string, number>;
  readonly routineCode: string;

  constructor(code: string, details: Record<string, number> = {}) {
    super();
    this.details = details;
    this.routineCode = code;
    this.name = "RoutineRefused";
  }
}

export default RoutineRefused;
