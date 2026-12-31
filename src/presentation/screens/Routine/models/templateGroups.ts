import { RoutineTemplateGroup } from "@domain/entities/routine/RoutineTemplateEntities";

// Spec 184 FR 21: the glyph of each group of the empty routines list (the tile drawn in the group color).
export const GROUP_ICONS: Record<RoutineTemplateGroup, string> = {
  HEALTH: "pill",
  HOME: "home-outline",
  PET: "paw",
  STUDY: "book-open-variant",
  WORKOUT: "dumbbell",
};
