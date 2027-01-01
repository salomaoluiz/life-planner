import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 181: the layout numbers of the artboards (padding 20x22 web / 16 phone, gaps 28 / 14 / 12 / 10).
function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, gap: spacing.xs + 2, minWidth: 0 },
      card: { gap: spacing.sm, padding: spacing.md },
      cardWide: {
        flexDirection: "row",
        gap: 28,
        paddingHorizontal: 22,
        paddingVertical: spacing.lg,
      },
      column: { flex: 1, gap: 14, minWidth: 0 },
      columnRight: { flex: 1, gap: spacing.xs + 2, minWidth: 0 },
      compactCard: {
        gap: spacing.xs + 2,
        paddingHorizontal: spacing.md,
        paddingVertical: 14,
      },
      compactRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs + 2,
        minHeight: 44,
      },
      emptyRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs + 2,
        minHeight: 60,
        paddingHorizontal: spacing.md,
      },
      group: { gap: spacing.xs + 2 },
      groupSecond: { paddingTop: spacing.xs + 2 },
      grow: { flex: 1 },
      header: { alignItems: "baseline", flexDirection: "row", gap: 10 },
      headerPhone: { alignItems: "baseline", flexDirection: "row", gap: 8 },
      line: { alignItems: "center", flexDirection: "row", gap: spacing.xs - 2 },
      lines: { gap: spacing.sm },
      linesCompact: { gap: spacing.xs + 2 },
      mainPhone: { gap: spacing.sm },
      more: { justifyContent: "center", minHeight: 44 },
      nameTarget: { flex: 1, minWidth: 0 },
      pointsGoal: { gap: 6, justifyContent: "center", minHeight: 44 },
      pointsReached: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs + 2,
        justifyContent: "space-between",
        minHeight: 44,
      },
      row: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: 56,
      },
      rowPhone: { gap: spacing.xs + 2 },
      rows: { gap: 0 },
      skeleton: { gap: spacing.xs + 2, padding: spacing.md },
      texts: { flex: 1, gap: 2, minWidth: 0 },
      textsPhone: { flex: 1, gap: 3, minWidth: 0 },
    }),
  };
}

export default useStyles;
