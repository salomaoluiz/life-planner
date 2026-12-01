import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        paddingTop: spacing.xs,
      },
      head: { alignItems: "flex-start", flexDirection: "row", gap: spacing.md },
      headText: { flex: 1, gap: spacing.xxs },
      line: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      lineLabel: { flex: 1 },
      lines: { gap: spacing.sm },
      // Web/tablet: the text on the left, the item lines on the right (spec 131 FR 14).
      split: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.xl,
      },
      splitColumn: { flex: 1, gap: spacing.sm },
      splitLines: { flex: 1 },
      stack: { gap: spacing.md },
    }),
  };
}

export default useStyles;
