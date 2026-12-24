import { StyleSheet } from "react-native";

// Spec 184 (artboard "Web · Salvar como modelo"): layout only. Left column 420 wide, padding 22/28, gap 16; right column padding
// 22/28, gap 10; the "Goes into the template" rows have a bottom divider (min h44, gap 12); the "Not included" box has padding 12/14,
// gap 4 and a margin-top of 6.
const styles = StyleSheet.create({
  columns: { flex: 1, flexDirection: "row", minHeight: 0 },
  hint: { gap: 6 },
  left: { gap: 16, paddingHorizontal: 28, paddingVertical: 22 },
  leftScroll: { flexBasis: 420, flexGrow: 0, flexShrink: 0, width: 420 },
  modes: { gap: 8 },
  notIncludedWrap: { paddingTop: 6 },
  right: { gap: 10, paddingHorizontal: 28, paddingVertical: 22 },
  rightScroll: { flex: 1, minWidth: 0 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 44,
  },
  rowText: { flex: 1, minWidth: 0 },
  stack: { gap: 16 },
  tasks: { gap: 10 },
});

export default styles;
