import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      filters: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      group: { gap: spacing.xs },
      rowBody: { flex: 1, gap: 2 },
      rowHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      screen: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
