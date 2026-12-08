import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      aside: { flexBasis: 300, flexGrow: 1, flexShrink: 1, gap: spacing.sm },
      body: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      column: { flexBasis: 440, flexGrow: 2, flexShrink: 1, gap: spacing.md },
      day: { gap: spacing.sm },
      dayBadge: { alignItems: "center", minWidth: 46 },
      dayHead: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      dayTitle: { flex: 1, gap: 2, minWidth: 120 },
      group: { gap: spacing.xs },
      itemActions: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      itemBody: { flex: 1, gap: 2, minWidth: 140 },
      itemRow: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      itemTime: { minWidth: 58 },
      screen: { gap: spacing.md },
      strip: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      targets: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      todoRow: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
