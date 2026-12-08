import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      cards: { flexDirection: "row", gap: spacing.sm },
      code: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      column: { gap: spacing.md },
      half: { flex: 1 },
      payment: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      paymentText: { flex: 1, gap: 2 },
      tiles: { flexDirection: "row", gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
