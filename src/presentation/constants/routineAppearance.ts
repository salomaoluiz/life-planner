// Stored routine colors are user data (spec 173): this file is on the ignore list of the color-literal lint rule.
// Same defaults as the API (a routine created without an appearance gets them).
export const DEFAULT_ROUTINE_COLOR = "#4F5BD5";
export const DEFAULT_ROUTINE_ICON = "clock-outline";

// The appearance of a routine as the API takes it: only what the user picked (the API fills in the rest).
export function appearanceFields(picked?: string, icon?: string) {
  return {
    ...(picked ? { color: picked } : {}),
    ...(icon ? { icon } : {}),
  };
}
