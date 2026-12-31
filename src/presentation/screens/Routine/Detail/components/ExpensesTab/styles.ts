import { StyleSheet } from "react-native";

import { STICKY_ACTION_BAR_HEIGHT } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";

// Layout of the Expenses tab (spec 187): the grids of the web tab and the stack of the phone one. Every visual detail (radii,
// chips, bars) belongs to the kit components.
function useStyles() {
  const { colors } = useKitTheme();

  return {
    styles: StyleSheet.create({
      aside: { flex: 1, gap: 18, minWidth: 0 },
      barSpace: { height: STICKY_ACTION_BAR_HEIGHT },
      content: { alignItems: "flex-start", flexDirection: "row", gap: 18 },
      empty: { paddingVertical: 8 },
      footer: {
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingHorizontal: 18,
        paddingVertical: 12,
      },
      header: {
        alignItems: "center",
        borderBottomColor: colors.border,
        borderBottomWidth: 1,
        flexDirection: "row",
        gap: 10,
        paddingHorizontal: 18,
        paddingVertical: 16,
      },
      headerTitle: { flex: 1, minWidth: 0 },
      list: { flex: 2, minWidth: 0 },
      more: { alignItems: "center", paddingVertical: 8 },
      note: { paddingHorizontal: 18, paddingVertical: 14 },
      phoneHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        justifyContent: "space-between",
      },
      phoneStack: { gap: 12 },
      tileCell: { flex: 1, minWidth: 0 },
      tileGrid: { flexDirection: "row", gap: 14 },
      tilePair: { flexDirection: "row", gap: 10 },
      wideStack: { gap: 20 },
    }),
  };
}

export default useStyles;
