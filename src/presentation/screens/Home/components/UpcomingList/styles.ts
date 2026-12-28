import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: { flexDirection: "row", gap: spacing.xs },
      groupHeader: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: spacing.sm,
        paddingTop: spacing.sm,
      },
      inboxHeader: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        justifyContent: "space-between",
      },
      inboxSeeAll: { paddingTop: spacing.xs },
      sheet: { gap: spacing.sm },
      trailing: { alignItems: "flex-end", gap: spacing.xs },
      upcomingOnly: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        padding: spacing.sm,
      },
      upcomingOnlyText: { flex: 1, gap: spacing.xxs },
    }),
    theme,
  };
}

export default useStyles;
