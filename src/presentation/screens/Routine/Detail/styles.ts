import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      archivedHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
      },
      archivedRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xs,
      },
      aside: { flexBasis: 280, flexGrow: 0, flexShrink: 1, gap: spacing.sm },
      assignees: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      body: {
        alignItems: "flex-start",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
      },
      chips: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
      empty: {
        alignItems: "flex-start",
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
      },
      header: { alignItems: "center", flexDirection: "row", gap: spacing.md },
      headerActions: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
      },
      headerText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      list: { flexBasis: 480, flexGrow: 1, flexShrink: 1, minWidth: 0 },
      listHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
        paddingBottom: spacing.xs,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.sm,
      },
      roomFilter: {
        paddingBottom: spacing.xs,
        paddingHorizontal: spacing.lg,
      },
      roomFilterRow: { flexDirection: "row", gap: 8 },
      roomFilterRowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
      screen: { gap: spacing.md },
      taskLine: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
        paddingRight: spacing.xs,
      },
      taskRow: {
        alignItems: "center",
        flex: 1,
        flexDirection: "row",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
      },
      taskText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
      titleLine: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      topBar: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
      },
    }),
    theme,
  };
}

export default useStyles;
