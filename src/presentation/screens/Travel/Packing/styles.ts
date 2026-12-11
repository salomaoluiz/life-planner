import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      groupHead: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      groupTitle: { flex: 1 },
      item: { flexBasis: 480, flexGrow: 1, flexShrink: 1 },
      renameBody: { gap: spacing.md },
      screen: { gap: spacing.md },
      summary: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      summaryText: { flex: 1 },
    }),
    theme,
  };
}

export default useStyles;
