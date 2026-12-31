import { StyleSheet } from "react-native";

// Spec 184 (artboard "Web · Adicionar tarefas de um modelo"): layout only. Left column 340 wide, padding 22/24, gap 8; right column
// padding 22/28, gap 10; "Already in this routine" box padding 10/14, gap 6.
const styles = StyleSheet.create({
  columns: { flex: 1, flexDirection: "row", minHeight: 0 },
  existingLabel: { paddingTop: 8 },
  left: { gap: 8, paddingHorizontal: 24, paddingVertical: 22 },
  leftScroll: { flexBasis: 340, flexGrow: 0, flexShrink: 0, width: 340 },
  picker: { gap: 8 },
  pickerCompact: { gap: 8 },
  pickLabel: { paddingBottom: 4, paddingHorizontal: 4 },
  right: { gap: 10, paddingHorizontal: 28, paddingVertical: 22 },
  rightScroll: { flex: 1, minWidth: 0 },
  stack: { gap: 16 },
  tasks: { gap: 10 },
  tasksCompact: { gap: 0 },
});

export default styles;
