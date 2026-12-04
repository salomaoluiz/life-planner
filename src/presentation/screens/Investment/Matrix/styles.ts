import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;
  const { colors } = theme;

  return {
    colors,
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xxs },
      blocks: { gap: spacing.md, paddingBottom: spacing.xxl },
      card: { width: "100%" },
      cardBody: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      cardHead: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      cardLeft: { flexBasis: 320, flexGrow: 0, flexShrink: 1, gap: spacing.sm },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      grid: { gap: spacing.md },
      head: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      questions: { flex: 1, flexBasis: 280, gap: spacing.xxs, minWidth: 0 },
      toolbar: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    }),
  };
}

export default useStyles;
