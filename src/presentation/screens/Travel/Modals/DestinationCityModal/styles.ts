import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      candidate: { gap: 2 },
      candidates: { gap: spacing.xs },
      column: { flex: 1, gap: spacing.md },
      columns: { flexDirection: "row", gap: spacing.xl },
      columnsCompact: { flexDirection: "column", gap: spacing.lg },
      selected: { gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
