// Spec 185 (artboards "Manutenção", "Cômodos", "Tarefa"): the four colors of the rooms and maintenance design that no theme
// token matches (the amber of a due date, the maintenance badge pair, the text of the danger panel) and the six colors a
// new room starts from. Fixed design values, on the ignore list of the color-literal lint rule.
export interface RoomPalette {
  // "Vence em 10 dias": a date due within 30 days.
  amber: string;
  // The title and body of the delete confirmation panel.
  dangerPanelText: string;
  // The "Manutenção" badge of a task row.
  maintenanceBadgeBackground: string;
  maintenanceBadgeText: string;
}

const LIGHT: RoomPalette = {
  amber: "#B54708",
  dangerPanelText: "#7A271A",
  maintenanceBadgeBackground: "#FFF4E0",
  maintenanceBadgeText: "#93370D",
};

const DARK: RoomPalette = {
  amber: "#F5B94A",
  dangerPanelText: "#FFB4AB",
  maintenanceBadgeBackground: "rgba(245,185,74,0.14)",
  maintenanceBadgeText: "#F5B94A",
};

export function roomPalette(isDark: boolean): RoomPalette {
  return isDark ? DARK : LIGHT;
}

// The colors a new room can start from, before the 173 palette (the swatch order of the artboard "Web · Cômodos").
export const ROOM_SEED_COLORS: { key: string; value: string }[] = [
  { key: "terracotta", value: "#C2410C" },
  { key: "teal", value: "#0E7490" },
  { key: "violet", value: "#6D28D9" },
  { key: "green", value: "#15803D" },
  { key: "red", value: "#B42318" },
  { key: "graphite", value: "#475467" },
];

// The stored appearance of a room as the API takes it (a color and an icon).
export function roomFields(swatch: string, icon: string) {
  return { color: swatch, icon };
}

// A new room starts with the first suggested color and a generic icon (the API needs both).
export const DEFAULT_ROOM_COLOR = "#6D28D9";
export const DEFAULT_ROOM_ICON = "home";
