import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      column: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.md },
      columns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      group: { gap: spacing.xs },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      item: { gap: spacing.xs },
      screen: { gap: spacing.md },
      section: { gap: spacing.sm },
      summaryRow: { flexDirection: "row", justifyContent: "space-between" },
    }),
    theme,
  };
}

export default useStyles;
