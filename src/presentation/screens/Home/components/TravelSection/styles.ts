import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      body: { flex: 1, gap: spacing.xxs },
      card: { gap: spacing.md },
      cell: { flex: 1 },
      grid: { flexDirection: "row", gap: spacing.lg },
      headTexts: { flex: 1, gap: spacing.xxs },
      headTop: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      itemRow: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      itemTime: { minWidth: 44 },
      line: { gap: spacing.xs, justifyContent: "center", minHeight: 44 },
      lines: { gap: spacing.xs },
      stack: { gap: spacing.md },
      statusRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
    }),
    theme,
  };
}

export default useStyles;
