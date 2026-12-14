import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

const FACT_BASIS = 140;
const PERIOD_NAME = 84;

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      arrows: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      column: { flex: 1, gap: spacing.md },
      columns: { flexDirection: "row", gap: spacing.xl },
      columnsCompact: { flexDirection: "column", gap: spacing.lg },
      fact: { flexBasis: FACT_BASIS, flexGrow: 1 },
      facts: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
      hero: { alignItems: "center", flexDirection: "row", gap: spacing.md },
      heroText: { gap: 2 },
      period: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      periodName: { width: PERIOD_NAME },
      periods: { gap: spacing.sm },
      periodTemp: { flex: 1 },
      typical: { gap: spacing.xs },
    }),
    theme,
  };
}

export default useStyles;
