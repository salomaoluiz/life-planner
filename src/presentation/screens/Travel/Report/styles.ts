import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.md },
      columns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      head: { gap: spacing.xxs },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      line: { gap: spacing.xs },
      screen: { gap: spacing.md },
      section: { gap: spacing.sm },
      tile: { flexBasis: 200, flexGrow: 1, flexShrink: 1 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      trailing: { alignItems: "flex-end" },
    }),
    theme,
  };
}

export default useStyles;
