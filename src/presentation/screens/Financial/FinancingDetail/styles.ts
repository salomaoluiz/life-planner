import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      columns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
      content: { gap: spacing.lg, paddingBottom: spacing.xl },
      header: { gap: spacing.xs },
      historyRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
        paddingVertical: spacing.sm,
      },
      historyText: { flex: 1, gap: spacing.xs },
      main: { flexBasis: 420, flexGrow: 3, flexShrink: 1, gap: spacing.lg },
      root: { flex: 1 },
      scheduleCell: { flex: 1 },
      scheduleHead: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      scheduleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      side: { flexBasis: 300, flexGrow: 2, flexShrink: 1, gap: spacing.lg },
      sim: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      simCell: { flexBasis: 140, flexGrow: 1, gap: spacing.xs },
      tile: { flexBasis: 220, flexGrow: 1 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
    }),
  };
}

export default useStyles;
