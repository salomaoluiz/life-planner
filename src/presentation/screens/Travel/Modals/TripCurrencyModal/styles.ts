import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      field: { flexBasis: 160, flexGrow: 1 },
      fields: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      preview: { gap: spacing.xs },
      previewRow: { flexDirection: "row", justifyContent: "space-between" },
    }),
  };
}

export default useStyles;
