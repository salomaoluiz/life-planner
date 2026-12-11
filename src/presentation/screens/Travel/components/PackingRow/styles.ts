import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      badges: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      body: { flex: 1, minWidth: 0 },
      row: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
