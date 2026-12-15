import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      body: { flex: 1, gap: 2 },
      column: { flex: 1, gap: spacing.md },
      columns: { flexDirection: "row", gap: spacing.xl },
      columnsCompact: { flexDirection: "column", gap: spacing.lg },
      group: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      input: { width: 120 },
      person: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      personName: { flex: 1 },
    }),
    theme,
  };
}

export default useStyles;
