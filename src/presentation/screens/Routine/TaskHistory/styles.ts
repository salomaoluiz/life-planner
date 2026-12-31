import { StyleSheet } from "react-native";

// Spec 182 (artboards "Histórico da tarefa"): layout only; every visual detail is a kit component.
function useStyles() {
  return {
    styles: StyleSheet.create({
      body: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 20,
      },
      calendarColumn: {
        flexBasis: 640,
        flexGrow: 999,
        flexShrink: 1,
        minWidth: 0,
      },
      chips: { alignItems: "center", flexDirection: "row", gap: 8 },
      chipsScroll: { gap: 8 },
      doersHead: { alignItems: "baseline", flexDirection: "row", gap: 8 },
      grow: { flex: 1 },
      headerCompact: { alignItems: "center", flexDirection: "row", gap: 10 },
      headerText: { flex: 1, gap: 1, minWidth: 0 },
      headerWide: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 14,
      },
      headerWideText: { flex: 1, gap: 4, minWidth: 300 },
      screen: { gap: 20 },
      screenCompact: { gap: 14 },
      side: {
        flexBasis: 340,
        flexGrow: 1,
        flexShrink: 1,
        gap: 16,
        minWidth: 300,
      },
      tileCompact: { flex: 1, minWidth: 0 },
      tilesColumn: { gap: 10 },
      tilesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
      tilesRow: { flexDirection: "row", gap: 10 },
      tileWeb: { flexBasis: 200, flexGrow: 1, flexShrink: 1 },
      titleRow: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
      },
    }),
  };
}

export default useStyles;
