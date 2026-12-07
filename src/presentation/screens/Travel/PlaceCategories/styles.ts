import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      rowBody: { flex: 1, gap: 2 },
      screen: { gap: spacing.md },
      section: { gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
