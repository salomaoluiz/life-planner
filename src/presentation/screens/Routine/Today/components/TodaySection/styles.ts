import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { gap: spacing.xs },
      root: { gap: spacing.xs },
      row: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      // The collapsible row of the phone artboards: a white 48 px band with its text inset from the edge.
      toggle: {
        justifyContent: "center",
        minHeight: theme.sizes.size.buttonHeight,
        paddingHorizontal: spacing.md,
      },
    }),
    theme,
  };
}

export default useStyles;
