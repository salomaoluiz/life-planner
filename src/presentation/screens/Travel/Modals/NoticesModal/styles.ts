import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      column: { flex: 1, gap: spacing.md },
      columns: { flexDirection: "row", gap: spacing.xl },
      columnsCompact: { flexDirection: "column", gap: spacing.lg },
      greyed: { opacity: 0.5 },
      group: { gap: spacing.sm },
      switchRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      switchText: { flex: 1, gap: 2 },
    }),
    theme,
  };
}

export default useStyles;
