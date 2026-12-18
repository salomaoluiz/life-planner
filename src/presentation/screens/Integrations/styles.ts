import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      card: { flexGrow: 1 },
      cardActions: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "flex-end",
      },
      cardBody: { gap: spacing.sm },
      cardTop: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      cellCompact: { width: "100%" },
      cellWide: { flexBasis: 320, flexGrow: 1, minWidth: 280 },
      compactMeta: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xxs,
      },
      content: { gap: spacing.md },
      contentWithSticky: { paddingBottom: 96 },
      field: { flexBasis: 140, flexGrow: 1, minWidth: 140 },
      fields: {
        columnGap: spacing.lg,
        flexDirection: "row",
        flexWrap: "wrap",
        rowGap: spacing.sm,
      },
      grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.lg,
      },
      header: {
        alignItems: "flex-end",
        flexDirection: "row",
        gap: spacing.lg,
        justifyContent: "space-between",
      },
      headerCompact: {
        alignItems: "flex-start",
        flexDirection: "column",
      },
      headerText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      name: { flex: 1, minWidth: 0 },
      stickyBar: {
        bottom: 0,
        left: 0,
        padding: spacing.lg,
        position: "absolute",
        right: 0,
      },
    }),
    theme,
  };
}

export default useStyles;
