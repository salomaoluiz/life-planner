import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      screen: { gap: spacing.md },
      section: { gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
