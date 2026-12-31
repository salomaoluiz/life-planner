import { StyleSheet } from "react-native";

// Spec 184 (artboards "Web · Nova rotina: escolher e revisar" and "Celular · Nova rotina por modelo"): layout only; the dialog
// frame, the cards, the rows, the chips and the buttons are kit components or `Routine/components/Templates`.
const styles = StyleSheet.create({
  adjust: { gap: 10 },
  adjustColumn: { flex: 1, flexBasis: 240, gap: 8, minWidth: 0 },
  adjustColumns: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  adjustCompact: { gap: 12 },
  cards: { gap: 14 },
  cardsCompact: { gap: 10 },
  chipsScroll: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  columns: { flex: 1, flexDirection: "row", minHeight: 0 },
  compactBody: { gap: 14 },
  grow: { flex: 1, minWidth: 0 },
  label: { gap: 6 },
  leftChoose: {
    flexBasis: 340,
    flexGrow: 0,
    flexShrink: 0,
    gap: 8,
    padding: 22,
    width: 340,
  },
  leftReview: {
    flexBasis: 400,
    flexGrow: 0,
    flexShrink: 0,
    gap: 16,
    paddingHorizontal: 28,
    paddingVertical: 22,
    width: 400,
  },
  leftReviewScroll: { flexGrow: 0, flexShrink: 0, width: 400 },
  listHead: { alignItems: "center", flexDirection: "row", gap: 10 },
  right: { flex: 1, minWidth: 0 },
  rightChoose: { gap: 14, paddingHorizontal: 28, paddingVertical: 22 },
  rightReview: { gap: 10, paddingHorizontal: 28, paddingVertical: 22 },
  sectionLabel: { paddingBottom: 4, paddingHorizontal: 4, paddingTop: 12 },
  taskList: { gap: 10 },
  taskListCompact: { gap: 0 },
});

export default styles;
