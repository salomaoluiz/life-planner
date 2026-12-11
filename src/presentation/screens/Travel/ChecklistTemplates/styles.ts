import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      days: { width: 120 },
      editor: { flexBasis: 420, flexGrow: 2, flexShrink: 1, gap: spacing.sm },
      item: { gap: spacing.xs },
      itemHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      itemTitle: { flex: 1 },
      list: { flexBasis: 280, flexGrow: 1, flexShrink: 1, gap: spacing.sm },
      row: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      rowBody: { flex: 1, gap: 2 },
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
