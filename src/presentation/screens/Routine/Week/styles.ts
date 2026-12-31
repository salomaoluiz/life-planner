import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 178: the px of the artboards "Web · Semana", "Celular · Semana" and "Celular · Toque numa tarefa". Layout only:
// the radii, tints, borders and states live in the kit (`WeekGrid`, `OccurrenceChip`, `WeekGoalChip`, `DayPillStrip`,
// `Card`, `RoundCheck`, `Chip`).
function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      actions: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
      },
      band: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      cardBody: { gap: 10, paddingHorizontal: 14, paddingVertical: spacing.sm },
      cardRow: { alignItems: "center", flexDirection: "row", gap: 10 },
      cell: { gap: spacing.xs },
      day: { gap: spacing.xs },
      dayBody: { paddingHorizontal: spacing.sm, paddingVertical: 6 },
      dayHead: {
        alignItems: "baseline",
        flexDirection: "row",
        gap: spacing.xs,
        paddingHorizontal: spacing.xxs,
      },
      detailBody: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.md,
        paddingHorizontal: 18,
        paddingVertical: spacing.md,
      },
      detailText: { flex: 1, flexBasis: 360, gap: 3, minWidth: 0 },
      divider: { height: 24, marginHorizontal: 6 },
      fill: { flex: 1, minWidth: 0 },
      goalBar: { width: 60 },
      goalCount: { width: 30 },
      group: { paddingVertical: spacing.xs },
      groupHead: {
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.xs,
        paddingBottom: spacing.xxs,
      },
      itemMeta: { flex: 1, gap: 1, minWidth: 0 },
      itemRow: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        minHeight: 48,
        paddingVertical: spacing.xxs,
      },
      itemTitle: { alignItems: "center", flexDirection: "row", gap: 6 },
      itemTitleText: { flex: 1, minWidth: 0 },
      legend: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
      },
      moreButton: {
        alignSelf: "flex-start",
        height: 28,
        justifyContent: "center",
        paddingHorizontal: spacing.xs,
      },
      person: {
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        paddingTop: 2,
      },
      personText: { flex: 1, minWidth: 0 },
      screen: { gap: spacing.md },
      sheetActions: {
        flexDirection: "row",
        gap: 10,
        paddingVertical: spacing.xs,
      },
      sheetBox: { paddingHorizontal: spacing.sm, paddingVertical: 10 },
      sheetPrimary: { flex: 2 },
      sheetRow: { justifyContent: "center", minHeight: 48 },
      spacer: { flex: 1 },
      toolbar: {
        alignItems: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
      },
      weekLabel: { minWidth: 190 },
      weekNav: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
      weekNavCompact: { alignItems: "center", flexDirection: "row", gap: 6 },
    }),
    theme,
  };
}

export default useStyles;
