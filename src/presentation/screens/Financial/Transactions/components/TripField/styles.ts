import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

function useStyles() {
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: { gap: spacing.xs, marginBottom: spacing.sm },
    row: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    rowCleared: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    title: { flex: 1 },
  });

  return { styles };
}

export default useStyles;
