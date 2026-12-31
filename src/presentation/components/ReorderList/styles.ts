import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export const ROW_WEB = 48;
// Spec 185 (artboard "Web · Cômodos"): the `rows` variant is one bordered box (radius 16) whose rows (36 px tile + padding 10x14)
// are separated by a 1 px line; no number, a 16 px grip, 36 px outlined arrow buttons.
export const ROW_ROOMS = 56;
export const ROW_COMPACT = 52;
const BUTTON_WEB = 36;
const NUMBER_WIDTH = 16;

// Spec 175 artboard: rows 48 (web) / 52 (phone), radius md, 1 px border, buttons 36 square (44 on the phone).
export function useReorderStyles(compact: boolean, rows = false) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const rowHeight = rowHeightOf();
  const button = compact && !rows ? sizes.touchTarget : BUTTON_WEB;

  function rowHeightOf() {
    if (rows) {
      return ROW_ROOMS;
    }

    return compact ? ROW_COMPACT : ROW_WEB;
  }

  return {
    rowHeight,
    styles: rows ? rowsStyles() : defaultStyles(),
  };

  function rowsStyles() {
    return StyleSheet.create({
      button: {
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.sm,
        borderWidth: 1,
        height: button,
        justifyContent: "center",
        width: button,
      },
      dragging: { backgroundColor: colors.accentSoft },
      handle: {
        alignItems: "center",
        height: rowHeight,
        justifyContent: "center",
        width: 16,
      },
      list: {
        borderColor: colors.border,
        borderRadius: 16,
        borderWidth: 1,
        overflow: "hidden",
      },
      number: { width: 0 },
      row: {
        alignItems: "center",
        backgroundColor: colors.surface,
        flexDirection: "row",
        gap: 12,
        minHeight: rowHeight,
        paddingHorizontal: 14,
        paddingVertical: 10,
      },
      rowSeparated: { borderTopColor: colors.surfaceRaised, borderTopWidth: 1 },
      slot: { flex: 1, minWidth: 0 },
    });
  }

  function defaultStyles() {
    return StyleSheet.create({
      button: {
        alignItems: "center",
        backgroundColor: colors.surfaceRaised,
        borderRadius: radius.sm,
        height: button,
        justifyContent: "center",
        width: button,
      },
      dragging: {
        backgroundColor: colors.accentSoft,
        borderColor: colors.accent,
      },
      handle: {
        alignItems: "center",
        height: rowHeight,
        justifyContent: "center",
        width: spacing.lg,
      },
      list: { gap: spacing.xs },
      number: { width: NUMBER_WIDTH },
      row: {
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.md,
        borderWidth: 1,
        flexDirection: "row",
        gap: spacing.xs,
        height: rowHeight,
        paddingEnd: spacing.xxs,
        paddingStart: spacing.xxs,
      },
      rowSeparated: {},
      slot: { flex: 1, minWidth: 0 },
    });
  }
}
