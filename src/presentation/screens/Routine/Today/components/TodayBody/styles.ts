import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      // Spec 185 (artboard "Web · Hoje por cômodo"): the room cards in two columns on a wide layout (gap 18), one on the phone.
      group: { flexBasis: 320, flexGrow: 1, minWidth: 0 },
      groupCompact: { flexBasis: "100%", minWidth: 0 },
      groups: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 18,
      },
      root: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
