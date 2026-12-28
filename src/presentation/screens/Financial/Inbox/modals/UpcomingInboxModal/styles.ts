import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, flexDirection: "row", gap: spacing.lg },
      chips: { paddingBottom: spacing.sm },
      compactBody: { gap: spacing.md },
      dayText: { width: 46 },
      legendLabel: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      legendRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
        justifyContent: "space-between",
      },
      list: { flex: 1, gap: spacing.md },
      monthHeader: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingBottom: spacing.xs,
      },
      row: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      rowText: { flex: 1 },
      summary: { width: 340 },
      summaryStack: { gap: spacing.sm },
    }),
  };
}

export default useStyles;
