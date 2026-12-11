import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      number: { width: 96 },
      numbers: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      pane: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
