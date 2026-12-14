import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      editor: { flexBasis: 420, flexGrow: 2, flexShrink: 1, gap: spacing.sm },
      item: { gap: spacing.xs },
      itemHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      itemTitle: { flex: 1 },
      list: { flexBasis: 280, flexGrow: 1, flexShrink: 1, gap: spacing.sm },
      number: { width: 96 },
      row: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      screen: { gap: spacing.md },
      split: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
    }),
    theme,
  };
}

export default useStyles;
