import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      day: { gap: 0, paddingTop: spacing.xs },
      estimated: { gap: spacing.xs },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      list: { gap: 0 },
      section: { gap: spacing.md },
      sheet: { gap: spacing.sm },
      tile: { gap: spacing.xxs },
      tiles: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      tileWrap: { flexBasis: 160, flexGrow: 1 },
      trailing: { alignItems: "flex-end", gap: 2 },
      trailingRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
    }),
  };
}

export default useStyles;
