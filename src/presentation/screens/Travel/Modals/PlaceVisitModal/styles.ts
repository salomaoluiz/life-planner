import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { gap: spacing.md },
      stars: { flexDirection: "row", gap: spacing.xxs },
    }),
    theme,
  };
}

export default useStyles;
