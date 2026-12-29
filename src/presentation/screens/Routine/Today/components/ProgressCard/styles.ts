import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      header: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      root: { gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
