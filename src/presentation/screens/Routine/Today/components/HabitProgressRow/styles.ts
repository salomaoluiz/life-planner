import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

const BAR_MAX = 420;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      bar: { maxWidth: BAR_MAX },
      body: { flex: 1, gap: spacing.xs, minWidth: 0 },
      head: {
        alignItems: "baseline",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      root: {
        alignItems: "center",
        flex: 1,
        flexDirection: "row",
        gap: spacing.md,
        minHeight: 64,
      },
      rootCompact: {
        alignItems: "center",
        flex: 1,
        flexDirection: "row",
        gap: spacing.sm,
      },
      tap: { flex: 1, gap: spacing.xs, minWidth: 0 },
    }),
  };
}

export default useStyles;
