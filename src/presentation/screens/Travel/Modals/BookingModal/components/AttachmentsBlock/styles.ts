import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      cell: { flexBasis: "30%", flexGrow: 1, maxWidth: "33%", minWidth: 96 },
      grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
      header: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      headerTitle: { flex: 1 },
      root: { gap: spacing.xs },
      sheetActions: { gap: spacing.xs },
      strip: { flexDirection: "row", gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
