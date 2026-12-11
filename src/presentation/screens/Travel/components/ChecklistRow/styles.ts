import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      leading: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
