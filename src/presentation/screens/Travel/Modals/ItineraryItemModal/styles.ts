import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      column: { gap: spacing.md },
      picker: { gap: spacing.sm },
      row: { flexDirection: "row", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
