import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      row: { gap: spacing.xs },
      rowHead: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
        justifyContent: "space-between",
      },
      summaryRow: { flexDirection: "row", justifyContent: "space-between" },
    }),
  };
}

export default useStyles;
