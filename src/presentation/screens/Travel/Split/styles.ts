import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

const GROUP_BASIS = 260;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      body: { flex: 1, gap: 2 },
      footer: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
      group: { flexBasis: GROUP_BASIS, flexGrow: 1, flexShrink: 1 },
      groupBody: { gap: spacing.sm },
      groupHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      groups: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      line: { flexDirection: "row", justifyContent: "space-between" },
      row: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      rows: { gap: spacing.xs },
      screen: { gap: spacing.lg },
      settleColumns: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      settleMain: {
        flexBasis: 480,
        flexGrow: 2,
        flexShrink: 1,
        gap: spacing.md,
      },
      settleSide: { flexBasis: 260, flexGrow: 1, flexShrink: 1 },
      title: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
    }),
    theme,
  };
}

export default useStyles;
