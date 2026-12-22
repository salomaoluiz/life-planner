import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      columns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
      content: { gap: spacing.lg, paddingBottom: spacing.xl },
      header: { alignItems: "center", flexDirection: "row", gap: spacing.md },
      headerText: { flex: 1, gap: spacing.xs },
      historyRow: { gap: spacing.xs, paddingVertical: spacing.xs },
      historyRowText: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      itemRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
      },
      itemText: { flex: 1, gap: spacing.xs },
      legend: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      main: { flexBasis: 360, flexGrow: 1, flexShrink: 1, gap: spacing.lg },
      planCell: { flex: 1 },
      planRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      root: { flex: 1 },
      side: { flexBasis: 420, flexGrow: 1.25, flexShrink: 1, gap: spacing.lg },
      sourceRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
        paddingVertical: spacing.sm,
      },
      sourceText: { flex: 1, gap: spacing.xs },
      sourceValue: { alignItems: "flex-end", gap: spacing.xs },
      tabs: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      tile: { flexBasis: 220, flexGrow: 1 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
    }),
  };
}

export default useStyles;
