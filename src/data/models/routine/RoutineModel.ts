import {
  RoutineDetail,
  RoutinesCounts,
  RoutinesPage,
  RoutineSummary,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

// Spec 173 section 7: the API shape is the model; optional fields are normalized.
class RoutineModel {
  static toCounts(data: Json): RoutinesCounts {
    return {
      active: Number(data.active ?? 0),
      archived: Number(data.archived ?? 0),
    };
  }

  static toDetail(data: Json): RoutineDetail {
    return {
      archivedTasks: ((data.archivedTasks as Json[]) ?? []).map((item) =>
        RoutineTaskModel.toArchived(item),
      ),
      commentCount: Number((data.item as Json).commentCount ?? 0),
      item: RoutineModel.toSummary(data.item as Json),
      linkedExpenseCount: Number((data.item as Json).linkedExpenseCount ?? 0),
      markCount: Number((data.item as Json).markCount ?? 0),
      muted: data.muted === true,
      tasks: ((data.tasks as Json[]) ?? []).map((item) =>
        RoutineTaskModel.toTask(item),
      ),
    };
  }

  static toPage(data: Json): RoutinesPage {
    return {
      counts: RoutineModel.toCounts((data.counts as Json) ?? {}),
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineModel.toSummary(item),
      ),
      nextCursor: typeof data.nextCursor === "string" ? data.nextCursor : null,
    };
  }

  static toSummary(data: Json): RoutineSummary {
    const owner = (data.owner ?? {}) as Json;

    return {
      archivedAt: typeof data.archivedAt === "string" ? data.archivedAt : null,
      assigneeIds: ((data.assigneeIds as string[]) ?? []).map(String),
      color: String(data.color ?? ""),
      description:
        typeof data.description === "string" ? data.description : null,
      icon: String(data.icon ?? ""),
      id: String(data.id),
      name: String(data.name ?? ""),
      owner: {
        id: String(owner.id),
        name: String(owner.name ?? ""),
        type: owner.type as OwnerType,
      },
      readOnly: data.readOnly === true,
      taskCount: Number(data.taskCount ?? 0),
      taskPreview: ((data.taskPreview as string[]) ?? []).map(String),
    };
  }
}

export default RoutineModel;
