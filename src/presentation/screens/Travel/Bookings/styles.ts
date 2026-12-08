import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { gap: spacing.xs },
      cardHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      cardTitle: { flex: 1, gap: 2 },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      code: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      controls: { gap: spacing.sm },
      group: { gap: spacing.sm },
      screen: { gap: spacing.md },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
