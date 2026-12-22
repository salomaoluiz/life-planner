import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { flexBasis: 320, flexGrow: 1, flexShrink: 1 },
      cardBody: { gap: spacing.md },
      cardFooter: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      cardHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
      },
      cardHeaderText: { flex: 1, gap: spacing.xs },
      cardMoney: {
        alignItems: "flex-end",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      cards: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      content: { gap: spacing.lg, paddingBottom: spacing.xl },
      root: { flex: 1 },
      tile: { flexBasis: 200, flexGrow: 1 },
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
