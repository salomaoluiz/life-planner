import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      column: { gap: spacing.md },
      dateField: { flex: 1 },
      dates: { flexDirection: "row", gap: spacing.sm },
      list: { gap: spacing.xs },
      listHeader: { flexDirection: "row", justifyContent: "space-between" },
      trailing: { alignItems: "flex-end", gap: 2 },
    }),
  };
}

export default useStyles;
