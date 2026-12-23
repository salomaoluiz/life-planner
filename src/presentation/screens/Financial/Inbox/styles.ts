import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      column: { gap: spacing.md },
      compactItem: {
        gap: spacing.xs,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
      },
      compactTop: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      content: { gap: spacing.lg, paddingBottom: spacing.xxl },
      contentRow: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      flexButton: { flex: 1 },
      groupHeader: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
      },
      groupRows: { paddingHorizontal: spacing.xs },
      header: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      headerText: { flex: 1, gap: spacing.xxs },
      left: { flex: 1, gap: spacing.md, minWidth: 280 },
      meta: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
        paddingTop: spacing.xxs,
      },
      right: { gap: spacing.md, width: 340 },
      root: { flex: 1 },
      rowText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      sidebarStack: { gap: spacing.sm },
      summaryRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      trailing: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      trailingAmount: { alignItems: "flex-end", width: 110 },
    }),
    theme,
  };
}

export default useStyles;
