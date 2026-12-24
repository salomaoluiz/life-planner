import { StyleSheet } from "react-native";

// Spec 180: the card is padded 16x20, its parts sit 16 apart and are top aligned; the title block stacks with 5.
const PADDING_VERTICAL = 16;
const PADDING_HORIZONTAL = 20;
const GAP = 16;
const TEXT_GAP = 5;
const BADGE_GAP = 8;

function useStyles() {
  return {
    styles: StyleSheet.create({
      badgeLine: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: BADGE_GAP,
      },
      root: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: GAP,
        paddingHorizontal: PADDING_HORIZONTAL,
        paddingVertical: PADDING_VERTICAL,
      },
      text: { flex: 1, gap: TEXT_GAP, minWidth: 0 },
    }),
  };
}

export default useStyles;
