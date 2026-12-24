import { StyleSheet } from "react-native";

// Spec 183 (artboards "Web · Ocorrências da pessoa" and "Celular · Ocorrências da pessoa"): layout only; the dialog frame, the
// tiles, the bar, the chips and the rows are kit components.
const styles = StyleSheet.create({
  chipsScroll: { flexDirection: "row", flexWrap: "nowrap", gap: 8 },
  columns: { flex: 1, flexDirection: "row", minHeight: 0 },
  covering: { gap: 4 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  group: { gap: 6 },
  left: {
    flexBasis: 320,
    flexGrow: 0,
    flexShrink: 0,
    paddingHorizontal: 28,
    paddingVertical: 24,
    width: 320,
  },
  list: { gap: 6 },
  loadBlock: { gap: 6 },
  mini: { flexDirection: "row", gap: 8 },
  numbers: { flex: 1, gap: 16 },
  rateTile: { gap: 2 },
  right: { flex: 1, minWidth: 0 },
  rightContent: { gap: 6, paddingHorizontal: 28, paddingVertical: 16 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between" },
  sheetBody: { gap: 12 },
  spacer: { flex: 1 },
});

export default styles;
