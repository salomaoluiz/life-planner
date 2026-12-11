import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      pane: { gap: spacing.sm },
      row: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      rowBody: { flex: 1 },
    }),
    theme,
  };
}

export default useStyles;
