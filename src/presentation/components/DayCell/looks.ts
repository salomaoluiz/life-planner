import { useKitTheme } from "@components/utils/useKitTheme";

export type DayCellLook =
  | "ahead"
  | "done"
  | "missed"
  | "none"
  | "off"
  | "overdue"
  | "planned"
  | "skipped";

export interface DayCellLookStyle {
  background: string;
  border?: { color: string; style: "dashed" | "solid"; width: number };
  foreground: string;
  icon: null | string;
}

type Colors = ReturnType<typeof useKitTheme>["colors"];

// Spec 182: the fill, line, ink and icon of each look of a history day (the cell and the legend share them).
export function dayCellLooks(
  colors: Colors,
): Record<DayCellLook, DayCellLookStyle> {
  return {
    ahead: {
      background: colors.incomeSoft,
      foreground: colors.income,
      icon: "clock-outline",
    },
    done: {
      background: colors.income,
      foreground: colors.onAccent,
      icon: "check-bold",
    },
    missed: {
      background: colors.expenseSoft,
      border: { color: colors.expense, style: "dashed", width: 1.5 },
      foreground: colors.expense,
      icon: "close-thick",
    },
    none: {
      background: colors.background,
      foreground: colors.textSecondary,
      icon: null,
    },
    off: {
      background: colors.background,
      foreground: colors.textPrimary,
      icon: null,
    },
    overdue: {
      background: colors.warningSoft,
      border: { color: colors.warning, style: "solid", width: 1.5 },
      foreground: colors.warning,
      icon: null,
    },
    planned: {
      background: colors.surface,
      border: { color: colors.textSecondary, style: "solid", width: 1.5 },
      foreground: colors.textSecondary,
      icon: null,
    },
    skipped: {
      background: colors.surfaceRaised,
      foreground: colors.textSecondary,
      icon: "minus-thick",
    },
  };
}
