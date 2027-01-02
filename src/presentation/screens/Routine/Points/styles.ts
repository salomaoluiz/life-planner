import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 189: the px of the artboards "Web · Pontos" and "Celular · Pontos". Layout only: radii and tints live in the kit
// (`Card` `cornerRadius`, `PanelCard`, `ProgressBar`, `Badge`).
export const WEB = { cardRadius: 18 } as const;
export const PHONE = { cardRadius: 14 } as const;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actionRow: { flexDirection: "row", gap: spacing.xs },
      balanceCard: { flexBasis: 220, flexGrow: 1, gap: 2, minWidth: 0 },
      balances: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      balanceSmall: { gap: 2, minWidth: 104 },
      balanceStrip: { flexDirection: "row", gap: spacing.xs },
      columns: {
        alignItems: "flex-start",
        flexDirection: "row",
        gap: spacing.xl,
      },
      fill: { flex: 1, minWidth: 0 },
      goal: { gap: spacing.xs },
      goalHead: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      header: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      ledgerColumn: { maxWidth: 640, width: "100%" },
      ledgerLine: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingVertical: spacing.xs,
      },
      main: { flex: 1, gap: spacing.md, minWidth: 0 },
      monthNav: { alignItems: "center", flexDirection: "row", gap: 6 },
      request: { gap: spacing.xs },
      reward: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        minHeight: 52,
      },
      screen: { gap: 18 },
      section: { gap: spacing.sm },
      side: { gap: spacing.md, width: 380 },
      text: { flex: 1, gap: 2, minWidth: 0 },
    }),
    theme,
  };
}

export default useStyles;
