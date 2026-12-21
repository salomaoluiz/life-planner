import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      sheet: { gap: spacing.sm },
      trailing: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    }),
  };
}

export default useStyles;
