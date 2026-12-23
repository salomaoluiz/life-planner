import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { flexDirection: "row", gap: spacing.md },
      cardActions: { flexDirection: "row", gap: spacing.md },
      cardBody: { flex: 1, gap: spacing.xs, minWidth: 0 },
      cardName: { flex: 1, minWidth: 0 },
      cardTitle: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      chips: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      chipsSpacer: { flex: 1 },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      gridItem: {
        flexBasis: 360,
        flexGrow: 1,
        flexShrink: 1,
        maxWidth: "100%",
      },
      headerActions: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      list: { gap: spacing.sm },
      screen: { gap: spacing.lg },
    }),
    theme,
  };
}

export default useStyles;
