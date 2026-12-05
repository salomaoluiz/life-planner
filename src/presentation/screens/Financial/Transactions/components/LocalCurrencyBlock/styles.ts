import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

function useStyles() {
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    header: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    root: { gap: spacing.sm, marginBottom: spacing.sm },
    row: { alignItems: "flex-start", flexDirection: "row", gap: spacing.sm },
    rowEnd: { flex: 1 },
  });

  return { styles };
}

export default useStyles;
