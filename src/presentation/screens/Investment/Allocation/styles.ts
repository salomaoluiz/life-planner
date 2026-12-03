import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      aside: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.md },
      blocks: { gap: spacing.md, paddingBottom: spacing.xxl },
      cell: { flexShrink: 1, gap: spacing.xxs },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      classLine: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        paddingVertical: spacing.xs,
      },
      classMain: {
        flexBasis: 200,
        flexGrow: 1,
        flexShrink: 1,
        gap: spacing.xs,
      },
      classNumbers: { alignItems: "flex-end", gap: spacing.xxs, minWidth: 120 },
      column: {
        flexBasis: 560,
        flexGrow: 999,
        flexShrink: 1,
        gap: spacing.md,
        minWidth: 0,
      },
      columns: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      head: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      outside: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      row: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      title: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      toolbar: { gap: spacing.sm },
    }),
  };
}

export default useStyles;
