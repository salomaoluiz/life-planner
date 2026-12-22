import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { flexBasis: 360, flexGrow: 1, flexShrink: 1 },
      cardBody: { gap: spacing.md },
      cardFooter: {
        alignItems: "center",
        borderTopWidth: StyleSheet.hairlineWidth,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingTop: spacing.sm,
      },
      cardHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
      },
      cardHeaderText: { flex: 1, gap: spacing.xs },
      cardMoney: {
        alignItems: "baseline",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      cards: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      content: { gap: spacing.lg, paddingBottom: spacing.xl },
      footerEnd: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      panelRow: {
        flexDirection: "row",
        justifyContent: "space-between",
      },
      root: { flex: 1 },
      tile: { flexBasis: 220, flexGrow: 1 },
      tiles: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      toolbar: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        justifyContent: "space-between",
      },
    }),
  };
}

export default useStyles;
