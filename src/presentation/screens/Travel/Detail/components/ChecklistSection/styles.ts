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
      body: { flex: 1, gap: 2 },
      empty: { alignItems: "flex-start", gap: spacing.sm },
      header: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      rows: { gap: 0 },
      section: { gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
