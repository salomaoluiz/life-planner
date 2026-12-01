import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();

  return {
    styles: StyleSheet.create({
      actions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: theme.sizes.spacing.sm,
        justifyContent: "flex-end",
      },
      column: { gap: theme.sizes.spacing.md },
      pair: { flexDirection: "row", gap: theme.sizes.spacing.sm },
      pairItem: { flex: 1 },
    }),
    theme,
  };
}

export default useStyles;
