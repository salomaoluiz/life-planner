import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.xs,
      },
      column: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.sm },
      columns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      pace: { gap: spacing.xs },
      paceHeader: {
        alignItems: "baseline",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      section: { gap: spacing.md },
    }),
  };
}

export default useStyles;
