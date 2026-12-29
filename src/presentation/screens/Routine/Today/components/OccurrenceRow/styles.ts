import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      meta: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      root: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
