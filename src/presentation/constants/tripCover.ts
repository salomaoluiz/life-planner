// Stored trip cover colors are user data (spec 143): this file is on the ignore list of the color-literal lint rule.
// Same defaults as the API (a trip created without a cover gets them).
export const DEFAULT_TRIP_COLOR = "#4F5BD5";
export const DEFAULT_TRIP_ICON = "airplane";

// The cover of a trip as the API stores it.
export function coverFields(color: string, icon: string) {
  return { color, icon };
}
