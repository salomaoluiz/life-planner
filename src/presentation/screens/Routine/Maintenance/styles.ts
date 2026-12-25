import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 185 (artboards "Manutenção"): layout only; every visual detail is a kit component.
function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { alignItems: "center", flexDirection: "row", gap: 8 },
      divider: { height: 24, marginHorizontal: 6 },
      empty: { gap: spacing.sm },
      filters: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
      },
      roomChips: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
      },
      roomChipsCompact: { flexDirection: "row", gap: 8 },
      screen: { gap: 20 },
      screenCompact: { gap: spacing.md },
      sections: { gap: 20 },
      sectionsCompact: { gap: spacing.md },
      sheetBody: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
