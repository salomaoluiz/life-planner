import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      block: { gap: spacing.sm },
      body: { gap: spacing.md },
      empty: { alignItems: "flex-start", gap: spacing.sm },
      header: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      headerText: { flex: 1, flexBasis: 200, gap: 2 },
      legend: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      percentRow: {
        alignItems: "baseline",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      plan: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        justifyContent: "space-between",
      },
      planBlock: { gap: 2 },
      section: { flexBasis: 320, flexGrow: 1, flexShrink: 1, gap: spacing.md },
      sectionRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
      source: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      sourceName: { flex: 1, gap: 2, minWidth: 0 },
      sources: { gap: spacing.xs },
      sourceValue: { alignItems: "flex-end", gap: 2 },
      transfer: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      transferText: { flex: 1, gap: 2 },
    }),
  };
}

export default useStyles;
