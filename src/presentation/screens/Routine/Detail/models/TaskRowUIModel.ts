import {
  RoutineRotationUnit,
  RoutineTask,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineExpensePlanSummary } from "@domain/entities/routine/RoutineExpensePlanEntities";
import {
  RoutineStockLink,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  routineSummaryLine,
  SummaryContext,
} from "@screens/Routine/models/routineSummary";

import { rotationChip } from "./rotationChip";

// How the assignees of a task read: nobody (personal routine), any member, one person, or several ("Anyone").
export type AssigneeMode = "any" | "none" | "one" | "rotation" | "several";

export interface TaskPerson {
  name: string;
  photoUrl?: string;
}

export interface TaskRowContext extends SummaryContext {
  // Family routines only: a personal routine shows no assignee at all.
  isFamily: boolean;
  // Spec 175: the viewer ("You" in the turn chip) and the day the chip is about; without them a rotation shows no chip.
  meId?: string;
  members: Map<string, TaskPerson>;
  today?: string;
}

const SUMMARY_KEYS = {
  MONTH: "routines.detail.rotation.summaryMonth",
  OCCURRENCE: "routines.detail.rotation.summaryOccurrence",
  WEEK: "routines.detail.rotation.summaryWeek",
} as const;

// Spec 182 FR 25: the streak chip (from 2) and the 30 day rate chip of a task row.
export interface RateChipUI {
  a11y: string;
  label: string;
  tone: "income" | "neutral" | "warning";
}

export interface StreakChipUI {
  a11y: string;
  label: string;
}

const RATE_GOOD = 80;

// Spec 173 FR 23: name, "frequency · time", and who does it.
class TaskRowUIModel {
  readonly assigneeMode: AssigneeMode;
  // Spec 188: the chip of the plan the task drives (its value and status); null without a plan.
  readonly expensePlan: null | RoutineExpensePlanSummary;
  // Spec 177 FR 23: rotation and single-assignee family tasks open the "Next 14 days" list.
  readonly hasTurns: boolean;
  readonly id: string;
  readonly name: string;
  readonly people: TaskPerson[];
  // Spec 182: null for a ONCE task (no history).
  readonly rateChip: null | RateChipUI;
  // Spec 185 FR 1: the room of the task; null = no room.
  readonly roomId: null | string;
  // Spec 175 FR 17: the members in order (the unknown ones dropped), the rotation unit and the turn chip text.
  readonly rotationPeople: TaskPerson[];
  readonly rotationUnit: null | RoutineRotationUnit;
  // Spec 182: only from a streak of 2 (or a capped one).
  // Spec 186 FR 17: the items the task takes out of the stock, the way it does and the day the chips are read at.
  readonly stockItems: RoutineStockLink[];
  readonly stockMode: RoutineStockMode;
  readonly streakChip: null | StreakChipUI;
  readonly summary: string;
  readonly today: string | undefined;
  readonly turnChip: null | string;
  // Spec 176 FR 12: "weight 4" on a family task; a personal routine shows none.
  readonly weightText: null | string;

  constructor(task: RoutineTask, context: TaskRowContext) {
    this.id = task.id;
    this.name = task.name;
    this.roomId = task.roomId;
    this.expensePlan = task.expensePlan
      ? {
          currency: task.expensePlan.currency,
          status: task.expensePlan.status,
          value: task.expensePlan.value,
        }
      : null;
    this.stockItems = task.stockItems;
    this.stockMode = task.stockMode;
    this.today = context.today;
    const rotation =
      context.isFamily && task.assignmentMode === "ROTATION"
        ? task.rotation
        : null;

    this.rotationUnit = rotation?.unit ?? null;
    this.rotationPeople = (rotation?.memberIds ?? [])
      .map((id) => context.members.get(id))
      .filter((person): person is TaskPerson => person !== undefined);
    this.turnChip =
      rotation && context.today
        ? rotationChip({
            ...context,
            meId: context.meId ?? "",
            task,
            today: context.today,
          })
        : null;
    this.summary = rotation
      ? `${routineSummaryLine(task, context)} · ${context.t(SUMMARY_KEYS[rotation.unit])}`
      : routineSummaryLine(task, context);
    this.weightText = context.isFamily
      ? context.t("routines.detail.weight", { weight: task.weight })
      : null;
    this.people = context.isFamily
      ? task.assigneeIds
          .map((id) => context.members.get(id))
          .filter((person): person is TaskPerson => person !== undefined)
      : [];

    const history = task.history;

    this.streakChip =
      history && (history.streak >= 2 || history.streakCapped)
        ? {
            a11y: context.t("routines.detail.task.streakLabel", {
              count: history.streak,
            }),
            label: history.streakCapped
              ? context.t("routines.detail.task.streakCapped")
              : String(history.streak),
          }
        : null;

    if (history === null) {
      this.rateChip = null;
    } else if (history.rate30 === null) {
      this.rateChip = {
        a11y: context.t("routines.detail.task.rateNone"),
        label: "—",
        tone: "neutral",
      };
    } else {
      this.rateChip = {
        a11y: context.t("routines.detail.task.rateLabel", {
          rate: `${history.rate30}%`,
        }),
        label: `${history.rate30}%`,
        tone: history.rate30 >= RATE_GOOD ? "income" : "warning",
      };
    }

    this.hasTurns =
      context.isFamily &&
      task.archivedAt === null &&
      task.frequency.kind !== "TIMES_PER_WEEK" &&
      (rotation !== null || task.assigneeIds.length === 1);

    if (!context.isFamily) {
      this.assigneeMode = "none";
    } else if (rotation) {
      this.assigneeMode = "rotation";
    } else if (task.assigneeIds.length === 0) {
      this.assigneeMode = "any";
    } else {
      this.assigneeMode = task.assigneeIds.length === 1 ? "one" : "several";
    }
  }
}

export default TaskRowUIModel;
