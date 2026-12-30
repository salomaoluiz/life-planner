import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

export const RAIL_WIDTH = 240;
const ROW_ICON_SIZE = 22;
// Spec 165 adds the "To record" child to Finance: a tighter child keeps the main tabs in reach on a short window.
const CHILD_MIN_HEIGHT = 34;

function useStyles() {
  const { theme } = useTheme();
  const { borderRadius, size, spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      badge: { marginLeft: "auto" },
      child: {
        alignItems: "center",
        borderRadius: borderRadius.md,
        flexDirection: "row",
        minHeight: CHILD_MIN_HEIGHT,
        // aligned with the parent's label: row padding + icon + gap
        paddingLeft: spacing.sm + ROW_ICON_SIZE + spacing.sm,
        paddingRight: spacing.sm,
      },
      // Spec 177 (artboard "Hoje com pedidos"): min-width 22, height 22, radius 11, accent fill.
      countPill: {
        alignItems: "center",
        backgroundColor: theme.colors.accent,
        borderRadius: 11,
        height: 22,
        justifyContent: "center",
        marginLeft: "auto",
        minWidth: 22,
        paddingHorizontal: 6,
      },
      header: { gap: spacing.md },
      items: { flex: 1 },
      rail: {
        backgroundColor: theme.colors.surface,
        borderRightColor: theme.colors.border,
        borderRightWidth: 1,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        width: RAIL_WIDTH,
      },
      row: {
        alignItems: "center",
        borderRadius: borderRadius.md,
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: size.touchTarget,
        paddingHorizontal: spacing.sm,
      },
      rowActive: { backgroundColor: theme.colors.accentSoft },
      trailing: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
        marginLeft: "auto",
      },
    }),
    theme,
  };
}

export default useStyles;
