import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      card: { gap: spacing.xs },
      cardHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      cardTitle: { flex: 1, gap: 2 },
      controls: { gap: spacing.sm },
      filters: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      group: { gap: spacing.sm },
      item: { flexBasis: 320, flexGrow: 1, flexShrink: 1 },
      screen: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
