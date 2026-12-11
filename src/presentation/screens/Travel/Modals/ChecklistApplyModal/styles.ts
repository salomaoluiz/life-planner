import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      pane: { gap: spacing.sm },
      // The name takes the whole line; the "Suggested" badge sits under it so nothing is cut.
      row: { alignItems: "flex-start", gap: spacing.xs },
      rowBody: { alignSelf: "stretch" },
    }),
    theme,
  };
}

export default useStyles;
