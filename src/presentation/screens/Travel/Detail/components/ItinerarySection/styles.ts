import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      body: { flex: 1, gap: 2 },
      days: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      section: { gap: spacing.sm },
      tile: { flexBasis: 280, flexGrow: 1, flexShrink: 1, gap: spacing.xxs },
    }),
    theme,
  };
}

export default useStyles;
