import {
  RoutineScheduleMode,
  TaskFrequency,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 184: ready-made routines. The 12 presets live in the API (both locales); a user or a family saves its own templates.
export const ROUTINE_TEMPLATE_GROUPS = [
  "HOME",
  "PET",
  "WORKOUT",
  "HEALTH",
  "STUDY",
] as const;

export type RoutineTemplateGroup = (typeof ROUTINE_TEMPLATE_GROUPS)[number];

// 50 templates per owner, a template name of 1-60 and a description of 0-500 characters.
export const ROUTINE_TEMPLATE_LIMIT = 50;
export const ROUTINE_TEMPLATE_NAME_MAX = 60;
export const ROUTINE_TEMPLATE_DESCRIPTION_MAX = 500;
// The 173 ceiling of tasks in one routine (a template holds up to the same).
export const ROUTINE_TEMPLATE_TASKS_MAX = 100;

export interface RoutinePreset {
  color: string;
  description: string;
  group: RoutineTemplateGroup;
  icon: string;
  key: string;
  name: string;
  tasks: TemplateTask[];
}

export interface RoutineTemplateDetail {
  canWrite: boolean;
  template: RoutineTemplateItem & { tasks: TemplateTask[] };
}

export interface RoutineTemplateGroupInfo {
  key: RoutineTemplateGroup;
  name: string;
}

export interface RoutineTemplateItem {
  canWrite: boolean;
  color: string;
  description: null | string;
  icon: string;
  id: string;
  name: string;
  owner: { id: string; name: string; type: OwnerType };
  taskCount: number;
  taskPreview: string[];
}

export interface RoutineTemplates {
  groups: RoutineTemplateGroupInfo[];
  items: RoutineTemplateItem[];
  presets: RoutinePreset[];
}

export type SaveAsTemplateInput =
  | {
      description?: string;
      mode: "NEW";
      name: string;
      ownerId: string;
      ownerType: OwnerType;
    }
  | { mode: "REPLACE"; templateId: string };

export interface TemplateTask {
  frequency: TaskFrequency;
  // Spec 185 FR 25: the stored choice; null = automatic.
  maintenance: boolean | null;
  name: string;
  notes: null | string;
  // Spec 185 FR 25: the room a task goes to (a preset names a suggested room, a saved template the room name).
  room: null | TemplateTaskRoom;
  scheduleMode: RoutineScheduleMode;
  time: TaskTime;
  weight: number;
}

export interface TemplateTaskInput {
  frequency: TaskFrequency;
  maintenance?: boolean | null;
  name: string;
  notes?: null | string;
  // The room NAME: found by name in the owner's rooms or created (`roomsCreated` lists the new ones).
  room?: null | string;
  scheduleMode?: RoutineScheduleMode;
  time: TaskTime;
  weight?: number;
}

// `key` is the suggested-room key of a preset (KITCHEN...); null on a saved template.
export interface TemplateTaskRoom {
  key: null | string;
  name: string;
}
