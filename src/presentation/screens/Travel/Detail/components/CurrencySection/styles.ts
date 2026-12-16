import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { gap: spacing.md },
      empty: { alignItems: "flex-start", gap: spacing.sm },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      headerActions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      headerText: { flex: 1, flexBasis: 200, gap: 2 },
      purchase: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
        paddingVertical: spacing.xs,
      },
      purchaseCell: { flexBasis: 90, flexGrow: 1 },
      purchases: { gap: spacing.xs },
      tile: { flexBasis: 220, flexGrow: 1, flexShrink: 1, gap: spacing.xs },
      tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      wallet: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      walletName: { flex: 1, flexBasis: 160, gap: 2 },
      wallets: { gap: spacing.xs },
    }),
  };
}

export default useStyles;
