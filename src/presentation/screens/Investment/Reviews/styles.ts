import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      agendaLegend: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      blocks: { gap: spacing.md, paddingBottom: spacing.xxl },
      columns: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      featured: {
        flexBasis: 560,
        flexGrow: 999,
        flexShrink: 1,
        minWidth: 0,
      },
      group: { gap: spacing.xxs },
      head: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      headTitle: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      queue: { flexBasis: 340, flexGrow: 1, flexShrink: 1, minWidth: 0 },
      queueRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: 44,
        paddingVertical: spacing.xs,
      },
      queueText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      sinceRow: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      sinceRows: { gap: spacing.xxs },
      stat: { flexBasis: 120, flexGrow: 1, gap: spacing.xxs },
      stats: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    }),
  };
}

export default useStyles;
