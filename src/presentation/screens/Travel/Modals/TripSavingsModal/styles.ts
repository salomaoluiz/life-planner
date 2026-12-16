import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      cap: { flexBasis: 150, flexShrink: 0 },
      column: { gap: spacing.md },
      field: { flexBasis: 160, flexGrow: 1 },
      fields: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      pickerRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      preview: { gap: spacing.xs },
      previewRow: { flexDirection: "row", justifyContent: "space-between" },
      source: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      sourceName: { flex: 1, gap: 2, minWidth: 140 },
      sources: { gap: spacing.xs },
      toolbar: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    }),
  };
}

export default useStyles;
