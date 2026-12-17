import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      cardBody: { gap: spacing.xxs, padding: spacing.md },
      cardCover: {
        alignItems: "center",
        height: 96,
        justifyContent: "center",
      },
      cardEstimate: { gap: 2, marginTop: spacing.xs },
      cardFooter: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: spacing.xs,
      },
      cardTitleRow: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.xs,
        justifyContent: "space-between",
      },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      gridItem: {
        flexBasis: 280,
        flexGrow: 1,
        flexShrink: 1,
        maxWidth: "100%",
      },
      headerActions: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      highlight: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
      },
      highlightText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      ideaRow: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.sm,
      },
      ideaWide: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.md,
      },
      ideaWideBody: { flex: 1, gap: spacing.xs, minWidth: 0 },
      ideaWideEstimate: { flexShrink: 1, gap: 2, minWidth: 0 },
      ideaWideFooter: {
        alignItems: "flex-end",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
        justifyContent: "space-between",
        marginTop: spacing.xs,
      },
      list: { gap: spacing.sm },
      row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      rowText: { flex: 1, gap: 2, minWidth: 0 },
      screen: { gap: spacing.lg },
      section: { gap: spacing.sm },
      titleLine: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      yearBlock: { gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
