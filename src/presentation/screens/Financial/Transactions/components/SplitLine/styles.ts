import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "flex-end",
      },
      amount: { alignItems: "flex-end", gap: spacing.xxs },
      badges: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      body: { paddingBottom: spacing.sm, paddingHorizontal: spacing.sm },
      footer: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingVertical: spacing.sm,
        width: "100%",
      },
      header: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: 56,
        padding: spacing.sm,
      },
      headerInvoice: { paddingHorizontal: 0 },
      headerText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      part: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: 44,
        paddingVertical: spacing.xs,
      },
      partAmount: { alignItems: "flex-end" },
      partColumn: { width: "50%" },
      partFull: { width: "100%" },
      parts: { flexDirection: "row", flexWrap: "wrap" },
      partsIndent: { paddingLeft: spacing.xl },
      partText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      tags: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    }),
  };
}

export default useStyles;
