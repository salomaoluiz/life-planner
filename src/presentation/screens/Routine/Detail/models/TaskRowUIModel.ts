import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import {
  routineSummaryLine,
  SummaryContext,
} from "@screens/Routine/models/routineSummary";

// How the assignees of a task read: nobody (personal routine), any member, one person, or several ("Anyone").
export type AssigneeMode = "any" | "none" | "one" | "several";

export interface TaskPerson {
  name: string;
  photoUrl?: string;
}

export interface TaskRowContext extends SummaryContext {
  // Family routines only: a personal routine shows no assignee at all.
  isFamily: boolean;
  members: Map<string, TaskPerson>;
}

// Spec 173 FR 23: name, "frequency · time", and who does it.
class TaskRowUIModel {
  readonly assigneeMode: AssigneeMode;
  readonly id: string;
  readonly name: string;
  readonly people: TaskPerson[];
  readonly summary: string;

  constructor(task: RoutineTask, context: TaskRowContext) {
    this.id = task.id;
    this.name = task.name;
    this.summary = routineSummaryLine(task, context);
    this.people = context.isFamily
      ? task.assigneeIds
          .map((id) => context.members.get(id))
          .filter((person): person is TaskPerson => person !== undefined)
      : [];

    if (!context.isFamily) {
      this.assigneeMode = "none";
    } else if (task.assigneeIds.length === 0) {
      this.assigneeMode = "any";
    } else {
      this.assigneeMode = task.assigneeIds.length === 1 ? "one" : "several";
    }
  }
}

export default TaskRowUIModel;
