import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      groupHead: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
      },
      groupTitle: { flex: 1 },
      item: { flexBasis: 560, flexGrow: 1, flexShrink: 1 },
      screen: { gap: spacing.md },
      tile: { flexBasis: 150, flexGrow: 1, flexShrink: 1 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
