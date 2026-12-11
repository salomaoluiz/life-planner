import { ChecklistGroup } from "@domain/entities/travel/TripChecklistEntities";

// Spec 155 FR 2: each checklist group has a fixed color and icon (names of the icon catalog, spec 058). This file is on
// the ignore list of the color-literal lint rule.
export const CHECKLIST_GROUP_META: Record<
  ChecklistGroup,
  { color: string; icon: string }
> = {
  [ChecklistGroup.CONNECTIVITY]: { color: "#7C3AED", icon: "wifi" },
  [ChecklistGroup.DOCUMENTS]: { color: "#4F5BD5", icon: "file-document" },
  [ChecklistGroup.HEALTH]: { color: "#C2410C", icon: "medical-bag" },
  [ChecklistGroup.HOME]: { color: "#B45309", icon: "home" },
  [ChecklistGroup.MONEY]: { color: "#1F7A4D", icon: "cash" },
  [ChecklistGroup.OTHER]: { color: "#5B6475", icon: "dots-horizontal" },
  [ChecklistGroup.TRANSPORT]: { color: "#0E7490", icon: "bus" },
};
