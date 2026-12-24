import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 179 (artboards "Atrasadas"): layout only; every visual detail is a kit component.
function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: 8 },
      actionsCompact: { flexDirection: "row", gap: 8 },
      column: { flex: 1, minWidth: 0 },
      divider: { height: 24, marginHorizontal: 6 },
      emptyBody: {
        alignItems: "center",
        gap: 8,
        padding: 32,
      },
      groupBody: { gap: 4, paddingHorizontal: 18, paddingVertical: 16 },
      groupBodyCompact: { gap: 2, padding: 14 },
      groupHead: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        paddingBottom: 6,
      },
      groupHeadCompact: {
        alignItems: "center",
        flexDirection: "row",
        gap: 8,
        paddingBottom: 6,
      },
      growButton: { flex: 1 },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
      },
      headerCompact: { alignItems: "center", flexDirection: "row", gap: 10 },
      headerText: { flex: 1, gap: 2 },
      layout: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 20,
      },
      list: { flex: 999, flexBasis: 620, gap: 16, minWidth: 0 },
      missedBody: { paddingHorizontal: 18, paddingVertical: 6 },
      missedBodyCompact: { paddingHorizontal: 14, paddingVertical: 6 },
      missedRow: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 14,
        paddingVertical: 12,
      },
      missedRowCompact: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        minHeight: 60,
        paddingVertical: 8,
      },
      missedToggle: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        height: 52,
      },
      rowCompact: { gap: 8, paddingVertical: 10 },
      rowText: { flex: 1, flexBasis: 260, gap: 3, minWidth: 0 },
      rowWide: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 14,
        paddingVertical: 12,
      },
      screen: { gap: spacing.md },
      side: { flex: 1, flexBasis: 300, gap: 16, minWidth: 280 },
      spacer: { flex: 1 },
      tags: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
      },
      tagsCompact: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
      },
      toolbar: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
      },
    }),
    theme,
  };
}

export default useStyles;
