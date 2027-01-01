import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;
  const { colors } = theme;
  // Artboard 28 px gutter of the wide dialog, 22 px of the summary column
  const gutter = spacing.xl + spacing.xxs;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, flexDirection: "row", minHeight: 0 },
      chips: {
        borderBottomColor: colors.border,
        borderBottomWidth: 1,
        paddingHorizontal: gutter,
        paddingVertical: spacing.sm,
      },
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
      listContent: {
        paddingBottom: spacing.lg,
        paddingHorizontal: gutter,
        paddingTop: spacing.xs,
      },
      listScroll: { flex: 1, minHeight: 0 },
      monthHeader: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingBottom: spacing.xxs,
      },
      monthHeaderWide: { paddingTop: spacing.sm },
      row: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      rowText: { flex: 1 },
      summary: { flexGrow: 0, flexShrink: 0, minHeight: 0, width: 340 },
      summaryNote: {
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingTop: spacing.sm,
      },
      summaryStack: { flex: 1, gap: spacing.sm, minHeight: 0 },
      summaryStackPlain: { gap: spacing.sm },
    }),
  };
}

export default useStyles;
