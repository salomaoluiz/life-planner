import { StyleSheet } from "react-native";

// Spec 180 (artboards "Avisos desta rotina" web and sheet): two columns with a 28 px gap and 16 px between blocks on the
// dialog; one stack with 12 px on the sheet. The gaps are layout; every visual detail lives in the kit components.
const COLUMN_GAP = 28;

function createStyles(compact: boolean) {
  const gap = compact ? 12 : 16;

  return StyleSheet.create({
    chips: { flexDirection: "row", flexWrap: "wrap", gap: compact ? 6 : 8 },
    columns: compact
      ? { gap }
      : { columnGap: COLUMN_GAP, flexDirection: "row" },
    left: { flex: compact ? undefined : 1, gap, minWidth: 0 },
    list: { gap: compact ? 0 : 6 },
    right: { flex: compact ? undefined : 1, gap: compact ? 0 : 6, minWidth: 0 },
    typesBlock: { gap: compact ? 6 : 8 },
  });
}

export default createStyles;
