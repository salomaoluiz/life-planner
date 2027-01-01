import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 188 FR 14: `422 SERIES_MANAGED_BY_ROUTINE { routineId, taskId }`, a series-wide write on a series a routine task drives.
class SeriesManagedByRoutine extends BusinessError {
  readonly routineId?: string;
  readonly taskId?: string;

  constructor(routineId?: string, taskId?: string) {
    super();
    this.routineId = routineId;
    this.taskId = taskId;
    this.name = "SeriesManagedByRoutine";
  }
}

export default SeriesManagedByRoutine;
