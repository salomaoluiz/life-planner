import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

const CELL_WIDTH = 70;
const LEGEND_KEY = 14;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      body: { flex: 1, gap: spacing.xxs, minWidth: 220 },
      cell: { alignItems: "center", gap: spacing.xs },
      cellBox: { width: CELL_WIDTH },
      city: { minHeight: 14 },
      footer: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      footerText: { flex: 1, gap: 2, minWidth: 200 },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      legend: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      legendItem: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      legendKey: { height: LEGEND_KEY, width: LEGEND_KEY },
      section: { gap: spacing.sm },
      states: { gap: spacing.sm },
      strip: { flexDirection: "row", gap: spacing.xxs },
    }),
    theme,
  };
}

export default useStyles;
