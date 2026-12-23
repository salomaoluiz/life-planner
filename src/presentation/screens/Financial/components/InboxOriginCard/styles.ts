import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      nextBody: { flex: 1, gap: spacing.xxs },
      nextRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        padding: spacing.md,
      },
      nextTrailing: { alignItems: "flex-end", gap: spacing.xxs },
      rows: { paddingHorizontal: spacing.xs },
    }),
  };
}

export default useStyles;
