import {
  ROUTINE_TEMPLATE_GROUPS,
  RoutinePreset,
  RoutineTemplateDetail,
  RoutineTemplateGroup,
  RoutineTemplateItem,
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

// Spec 184 section 7: the API shape is the model. Owner names of a personal template are "" (the client shows "Personal").
class RoutineTemplateModel {
  static toDetail(data: Json): RoutineTemplateDetail {
    const template = (data.template ?? {}) as Json;

    return {
      canWrite: data.canWrite !== false,
      template: {
        ...RoutineTemplateModel.toItem(template),
        tasks: RoutineTemplateModel.toTasks(template.tasks),
      },
    };
  }

  static toGroup(value: unknown): RoutineTemplateGroup {
    return ROUTINE_TEMPLATE_GROUPS.includes(value as RoutineTemplateGroup)
      ? (value as RoutineTemplateGroup)
      : "HOME";
  }

  static toItem(data: Json): RoutineTemplateItem {
    const owner = (data.owner ?? {}) as Json;

    return {
      canWrite: data.canWrite !== false,
      color: String(data.color ?? ""),
      description:
        typeof data.description === "string" ? data.description : null,
      icon: String(data.icon ?? ""),
      id: String(data.id),
      name: String(data.name ?? ""),
      owner: {
        id: String(owner.id ?? ""),
        name: typeof owner.name === "string" ? owner.name : "",
        type: String(owner.type) as OwnerType,
      },
      taskCount: Number(data.taskCount ?? 0),
      taskPreview: Array.isArray(data.taskPreview)
        ? data.taskPreview.map(String)
        : [],
    };
  }

  static toPreset(data: Json): RoutinePreset {
    return {
      color: String(data.color ?? ""),
      description: String(data.description ?? ""),
      group: RoutineTemplateModel.toGroup(data.group),
      icon: String(data.icon ?? ""),
      key: String(data.key),
      name: String(data.name ?? ""),
      tasks: RoutineTemplateModel.toTasks(data.tasks),
    };
  }

  static toTask(data: Json): TemplateTask {
    return {
      frequency: RoutineTaskModel.toFrequency(data.frequency),
      name: String(data.name ?? ""),
      notes: typeof data.notes === "string" ? data.notes : null,
      time: RoutineTaskModel.toTime(data.time),
      weight: RoutineTaskModel.toWeight(data.weight),
    };
  }

  static toTasks(data: unknown): TemplateTask[] {
    return Array.isArray(data)
      ? data.map((task) => RoutineTemplateModel.toTask(task as Json))
      : [];
  }

  static toTemplates(data: Json): RoutineTemplates {
    return {
      groups: ((data.groups as Json[]) ?? []).map((group) => ({
        key: RoutineTemplateModel.toGroup(group.key),
        name: String(group.name ?? ""),
      })),
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineTemplateModel.toItem(item),
      ),
      presets: ((data.presets as Json[]) ?? []).map((preset) =>
        RoutineTemplateModel.toPreset(preset),
      ),
    };
  }
}

export default RoutineTemplateModel;
