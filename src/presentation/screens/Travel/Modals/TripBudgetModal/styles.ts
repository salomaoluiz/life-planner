import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      amount: { flexBasis: 150, flexShrink: 0 },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      column: { gap: spacing.md },
      daily: { gap: spacing.xs },
      dailySwitch: { alignItems: "center", gap: spacing.xxs },
      line: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      lineName: { flex: 1, gap: 2, minWidth: 120 },
      lines: { gap: spacing.xs },
      total: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      totalBox: { gap: spacing.xs },
    }),
  };
}

export default useStyles;
