import { StyleSheet } from "react-native";

// Spec 184 (artboards "Web · Modelos" and "Celular · Modelos"): layout only; the cards, the chips, the buttons and the tiles are
// kit components or `Routine/components/Templates`.
const styles = StyleSheet.create({
  back: { alignItems: "center", flexDirection: "row", gap: 6 },
  // Three cards a row on a wide window; the minimum width drops the grid to two (then one) on a narrower one.
  card: { flexBasis: "31.5%", flexGrow: 0, flexShrink: 0, minWidth: 280 },
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chipsScroll: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  compactBody: { gap: 10, paddingBottom: 16, paddingHorizontal: 16 },
  compactHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dashed: { gap: 8 },
  grow: { flex: 1, gap: 4, minWidth: 0 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  phone: { flex: 1 },
  screen: { gap: 20 },
  section: { gap: 10 },
  sectionHead: { alignItems: "baseline", flexDirection: "row", gap: 10 },
  sectionLabel: { paddingTop: 6 },
});

export default styles;
