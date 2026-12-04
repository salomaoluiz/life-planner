import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

function useStyles() {
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    message: { flex: 1 },
    root: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    spacer: { marginBottom: spacing.sm },
  });

  return { styles };
}

export default useStyles;
