import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      deadline: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      number: { flex: 1 },
      pane: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
