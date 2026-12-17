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
      fromIdea: { gap: spacing.xs },
      fromIdeaHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
        justifyContent: "space-between",
      },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      ideaCard: { gap: spacing.xs },
      ideaColumn: { gap: spacing.md },
      ideaColumns: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.lg,
      },
      ideaLeft: { flex: 2, gap: spacing.md, minWidth: 0 },
      ideaMeta: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      ideaRight: { flex: 3, gap: spacing.md, minWidth: 0 },
      screen: { gap: spacing.md },
      screenWithSticky: { paddingBottom: 96 },
      stickyBar: {
        bottom: 0,
        left: 0,
        padding: spacing.lg,
        position: "absolute",
        right: 0,
      },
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
