import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      preview: { gap: spacing.sm },
      previewHead: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      previewRow: {
        flexDirection: "row",
        gap: spacing.xs,
        justifyContent: "space-between",
      },
      previewRowCell: { flex: 1 },
      previewRowMonth: { flex: 1.2 },
      tile: { flexBasis: 140, flexGrow: 1 },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      tileWide: { flexBasis: "100%", flexGrow: 1 },
    }),
  };
}

export default useStyles;
