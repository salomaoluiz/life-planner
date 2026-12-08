import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { gap: spacing.xs },
      cardHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      cardTitle: { flex: 1, gap: 2 },
      code: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      struck: { textDecorationLine: "line-through" },
    }),
    theme,
  };
}

export default useStyles;
