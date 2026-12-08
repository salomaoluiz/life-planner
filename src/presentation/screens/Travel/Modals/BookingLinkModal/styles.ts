import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.sm },
      row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      rowText: { flex: 1, gap: 2 },
    }),
    theme,
  };
}

export default useStyles;
