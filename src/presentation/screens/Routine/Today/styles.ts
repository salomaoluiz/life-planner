import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      banner: { alignSelf: "stretch" },
      columns: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.lg,
      },
      main: {
        flexBasis: 420,
        flexGrow: 1,
        flexShrink: 1,
        gap: spacing.md,
        minWidth: 0,
      },
      screen: { gap: spacing.md },
      side: { flexBasis: 320, flexGrow: 0, gap: spacing.md, maxWidth: "100%" },
    }),
    theme,
  };
}

export default useStyles;
