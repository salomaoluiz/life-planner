import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      block: { gap: spacing.xxs, minWidth: 160 },
      blocks: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
      body: { flex: 1, gap: spacing.sm, minWidth: 240 },
      card: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.sm },
      cards: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      countdown: { gap: spacing.xs, justifyContent: "center" },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      screen: { gap: spacing.md },
      titleLine: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      traveler: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      travelerName: { flex: 1 },
      travelersHeader: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
    }),
    theme,
  };
}

export default useStyles;
