import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export const ROW_WEB = 48;
export const ROW_COMPACT = 52;
const BUTTON_WEB = 36;
const NUMBER_WIDTH = 16;

// Spec 175 artboard: rows 48 (web) / 52 (phone), radius md, 1 px border, buttons 36 square (44 on the phone).
export function useReorderStyles(compact: boolean) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const rowHeight = compact ? ROW_COMPACT : ROW_WEB;
  const button = compact ? sizes.touchTarget : BUTTON_WEB;

  return {
    rowHeight,
    styles: StyleSheet.create({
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
      slot: { flex: 1, minWidth: 0 },
    }),
  };
}
