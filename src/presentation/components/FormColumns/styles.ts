import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

function useStyles(
  columns: 1 | 2,
  leftWidth?: number,
  compactGap: "lg" | "md" = "md",
  fluid: {
    fluid?: boolean;
    leftFlex?: number;
    middleFlex?: number;
    rightFlex?: number;
  } = {},
  plain: false | { gap: number } = false,
) {
  const { colors, spacing } = useKitTheme();
  const wide = columns === 2;

  function wideRight() {
    if (plain) {
      return { flex: fluid.rightFlex ?? 1, gap: spacing.lg, minWidth: 0 };
    }

    return {
      borderLeftColor: colors.border,
      borderLeftWidth: 1,
      flex: 1,
      gap: spacing.lg,
      minWidth: 0,
      paddingLeft: spacing.xxl,
    };
  }

  return StyleSheet.create({
    fluidContent: { gap: spacing.lg, padding: spacing.xxl },
    fluidLeft: { flex: fluid.leftFlex ?? 1, minWidth: 0 },
    fluidMiddle: {
      backgroundColor: colors.surfaceRaised,
      borderLeftColor: colors.border,
      borderLeftWidth: 1,
      flex: fluid.middleFlex ?? 1,
      minWidth: 0,
    },
    fluidRight: {
      borderLeftColor: colors.border,
      borderLeftWidth: 1,
      flex: fluid.rightFlex ?? 1,
      minWidth: 0,
    },
    fluidRoot: { flex: 1, flexDirection: "row", minHeight: 0 },
    left: wide
      ? {
          gap: spacing.lg,
          ...(leftWidth
            ? { width: leftWidth }
            : { flex: plain ? (fluid.leftFlex ?? 1) : 1, minWidth: 0 }),
        }
      : { gap: spacing[compactGap] },
    right: wide ? wideRight() : { gap: spacing[compactGap] },
    root: wide
      ? { columnGap: plain ? plain.gap : spacing.xxl, flexDirection: "row" }
      : { gap: spacing[compactGap] },
  });
}

export default useStyles;
