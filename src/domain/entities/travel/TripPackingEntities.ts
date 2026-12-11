import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 156: the packing list of a trip and its packing templates.
export enum PackingQuantityMode {
  FIXED = "FIXED",
  NONE = "NONE",
  PER_DAY = "PER_DAY",
}

export interface PackingApplyResult {
  created: number;
  items: PackingItem[];
  lookups: PackingLookups;
  skipped: number;
}

export interface PackingCategory {
  key: string;
  name: string;
  packed: number;
  // The suggested category this one matches (colour, icon and order); absent for a category of the user's own.
  preset?: string;
  total: number;
}

export interface PackingCounts {
  packed: number;
  toBuy: number;
  total: number;
}

export interface PackingItem {
  category: string;
  categoryKey: string;
  effectiveQuantity?: number;
  id: string;
  name: string;
  notes?: string;
  packedAt?: string;
  packedBy?: string;
  quantity?: number;
  quantityMax?: number;
  quantityMode: PackingQuantityMode;
  toBuy: boolean;
  travelerId?: string;
}

export interface PackingLookups {
  travelers: PackingTraveler[];
  users: { id: string; name: string }[];
}

export interface PackingPreset {
  items: PackingTemplateItem[];
  key: PackingPresetKey;
  name: string;
}

export type PackingPresetKey = "BASIC";

export interface PackingTemplate {
  id: string;
  items: PackingTemplateItem[];
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface PackingTemplateItem {
  category: string;
  name: string;
  notes?: string;
  perTraveler: boolean;
  quantity?: number;
  quantityMax?: number;
  quantityMode: PackingQuantityMode;
}

export interface PackingTemplateRead {
  canWrite: boolean;
  template: PackingTemplate;
}

export interface PackingTemplatesResult {
  items: PackingTemplateSummary[];
  presets: PackingPreset[];
}

export interface PackingTemplateSummary {
  canWrite: boolean;
  categoryCount: number;
  id: string;
  itemCount: number;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface PackingTraveler {
  id: string;
  isMe: boolean;
  kind: "GUEST" | "MEMBER";
  name: string;
}

export type PackingUnpackScope = "ALL" | "SHARED" | "TRAVELER";

export interface TripPacking {
  canWrite: boolean;
  categories: PackingCategory[];
  counts: PackingCounts;
  // Absent on the `summary` read.
  items?: PackingItem[];
  lookups?: PackingLookups;
  tripDays: number;
}
