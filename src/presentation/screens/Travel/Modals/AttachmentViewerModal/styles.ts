import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      rename: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      renameField: { flex: 1 },
    }),
    theme,
  };
}

export default useStyles;
