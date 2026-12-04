import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      blocks: { gap: spacing.md, paddingBottom: spacing.xxl },
      card: { flexBasis: 420, flexGrow: 1, flexShrink: 1, minWidth: 0 },
      cardBody: { gap: spacing.sm },
      cardHead: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      grid: {
        alignItems: "stretch",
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
      questions: { gap: spacing.xxs },
      toolbar: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    }),
  };
}

export default useStyles;
