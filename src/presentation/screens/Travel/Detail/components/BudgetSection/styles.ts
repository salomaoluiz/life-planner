import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, gap: spacing.xs, minWidth: 0 },
      empty: { alignItems: "flex-start", gap: spacing.sm },
      header: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      name: { flexBasis: 230, flexShrink: 0, gap: 2 },
      nameCompact: { flex: 1, gap: 2 },
      row: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
      },
      rowCompact: { alignItems: "stretch", flexDirection: "column", gap: 6 },
      rows: { gap: 0 },
      rowTop: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      section: { gap: spacing.md },
      tile: { gap: 2 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      tileWrap: { flexBasis: 180, flexGrow: 1, flexShrink: 1 },
      trailing: {
        alignItems: "flex-end",
        flexBasis: 210,
        flexShrink: 0,
        gap: 2,
      },
      trailingCompact: { alignItems: "flex-start", gap: 2 },
    }),
  };
}

export default useStyles;
