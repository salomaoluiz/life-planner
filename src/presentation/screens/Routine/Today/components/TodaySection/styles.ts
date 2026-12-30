import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { gap: spacing.xs },
      // Spec 179 (artboard "Hoje com De dias anteriores"): the 48 px "See all" row, centered, chevron 16.
      link: {
        alignItems: "center",
        flexDirection: "row",
        gap: 6,
        justifyContent: "center",
        minHeight: theme.sizes.size.buttonHeight,
      },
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
