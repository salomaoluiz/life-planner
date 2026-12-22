import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      block: { gap: spacing.sm },
      blockHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      blockText: { flex: 1, gap: spacing.xs },
      field: { flex: 1, minWidth: 140 },
      fieldNarrow: { flexBasis: 110, flexGrow: 0 },
      nameRow: {
        alignItems: "flex-end",
        flexDirection: "row",
        gap: spacing.md,
      },
      pair: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      previewRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      previewTile: { flexBasis: 140, flexGrow: 1, gap: spacing.xs },
      previewTiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      previewToggle: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      sourceRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      sources: { gap: spacing.sm },
    }),
  };
}

export default useStyles;
