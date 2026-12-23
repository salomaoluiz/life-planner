import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 176: the px of the artboards "Web · Divisão da semana" and "Celular · Divisão da semana". Layout only: the
// radii, tints and bars live in the kit (`Card` `cornerRadius`, `StatusPanel`, `MarkerBar`, `LegendKey`).
export const WEB = { cardRadius: 18, rowRadius: 14 } as const;
export const PHONE = { cardRadius: 16, rowRadius: 12 } as const;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      bars: { gap: 6, minWidth: 0 },
      blockHead: { alignItems: "center", flexDirection: "row", gap: 10 },
      columns: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.xl,
      },
      done: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      doneText: { width: 96 },
      families: { flexDirection: "row", gap: spacing.xs },
      fill: { flex: 1, minWidth: 0 },
      legend: { alignItems: "center", flexDirection: "row", gap: spacing.md },
      main: { flex: 1, gap: spacing.md, minWidth: 0 },
      nameRow: {
        alignItems: "baseline",
        flexDirection: "row",
        gap: spacing.xs,
      },
      person: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      rowText: { flex: 1, gap: 6, minWidth: 0 },
      screen: { gap: 18 },
      section: { gap: spacing.sm },
      side: { gap: spacing.md, width: 340 },
      tableCell: { gap: 2 },
      tableHeader: {
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: 6,
      },
      tableRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      unassignedRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      weekLabel: { minWidth: 150 },
      weekNav: { alignItems: "center", flexDirection: "row", gap: 6 },
    }),
    theme,
  };
}

export default useStyles;
