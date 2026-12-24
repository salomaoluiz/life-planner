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
      // The pill itself is the kit CountPill (specs 177 and 179); this only pushes it to the end of the row.
      countPill: { marginLeft: "auto" },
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
