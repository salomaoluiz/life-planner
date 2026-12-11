import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 155: the preparation checklist of a trip and its templates.
export enum ChecklistGroup {
  CONNECTIVITY = "CONNECTIVITY",
  DOCUMENTS = "DOCUMENTS",
  HEALTH = "HEALTH",
  HOME = "HOME",
  MONEY = "MONEY",
  OTHER = "OTHER",
  TRANSPORT = "TRANSPORT",
}

// The display order of the groups (FR 2).
export const CHECKLIST_GROUPS: ChecklistGroup[] = [
  ChecklistGroup.DOCUMENTS,
  ChecklistGroup.HEALTH,
  ChecklistGroup.MONEY,
  ChecklistGroup.CONNECTIVITY,
  ChecklistGroup.TRANSPORT,
  ChecklistGroup.HOME,
  ChecklistGroup.OTHER,
];

export enum ChecklistState {
  DONE = "DONE",
  DUE_SOON = "DUE_SOON",
  LATE = "LATE",
  NO_DEADLINE = "NO_DEADLINE",
  ON_TIME = "ON_TIME",
}

export interface ChecklistApplyResult {
  created: number;
  items: ChecklistItem[];
  lookups: ChecklistLookups;
  skipped: number;
}

export interface ChecklistCounts {
  done: number;
  dueSoon: number;
  late: number;
  noDeadline: number;
  total: number;
}

export interface ChecklistItem {
  daysBefore?: number;
  doneAt?: string;
  doneBy?: string;
  dueDate?: string;
  group: ChecklistGroup;
  id: string;
  notes?: string;
  state: ChecklistState;
  title: string;
  travelerId?: string;
}

export interface ChecklistLookups {
  travelers: ChecklistTraveler[];
  users: { id: string; name: string }[];
}

export interface ChecklistPreset {
  items: ChecklistTemplateItem[];
  key: ChecklistPresetKey;
  name: string;
}

export type ChecklistPresetKey = "DOMESTIC" | "HOME" | "INTERNATIONAL";

export interface ChecklistTemplate {
  id: string;
  items: ChecklistTemplateItem[];
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface ChecklistTemplateItem {
  daysBefore?: number;
  group: ChecklistGroup;
  notes?: string;
  perTraveler: boolean;
  title: string;
}

export interface ChecklistTemplateRead {
  canWrite: boolean;
  template: ChecklistTemplate;
}

export interface ChecklistTemplatesResult {
  items: ChecklistTemplateSummary[];
  presets: ChecklistPreset[];
}

export interface ChecklistTemplateSummary {
  canWrite: boolean;
  id: string;
  itemCount: number;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface ChecklistTraveler {
  id: string;
  kind: "GUEST" | "MEMBER";
  name: string;
}

export interface TripChecklist {
  canWrite: boolean;
  counts: ChecklistCounts;
  items: ChecklistItem[];
  lookups?: ChecklistLookups;
  nextDue?: string;
  suggestedPreset: "DOMESTIC" | "INTERNATIONAL";
}
