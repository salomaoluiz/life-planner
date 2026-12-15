import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      avatar: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      body: { flex: 1, gap: 2 },
      card: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      cards: { gap: spacing.sm },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      net: { alignItems: "flex-end", gap: 2 },
      section: { gap: spacing.md },
    }),
    theme,
  };
}

export default useStyles;
