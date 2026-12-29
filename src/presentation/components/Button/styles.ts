import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

// Spec 176: the small button of a card row (the Apply of a suggestion): 44 px high, radius 12, padding 18.
const SMALL_PADDING = 18;
const SMALL_RADIUS = 12;

export type ButtonVariant = "destructive" | "ghost" | "primary" | "secondary";

function HEIGHTS(sizes: { buttonHeight: number; touchTarget: number }) {
  return {
    lg: sizes.buttonHeight + 6,
    md: sizes.buttonHeight,
    sm: sizes.touchTarget,
  };
}

function useStyles(
  variant: ButtonVariant,
  size: "lg" | "md" | "sm",
  fullWidth: boolean,
  tone?: "expense",
  inline?: boolean,
  disabled?: boolean,
) {
  const { colors, radius, sizes, spacing } = useKitTheme();

  function paddingOf() {
    if (variant === "ghost" && inline) {
      return 0;
    }

    return size === "sm" ? SMALL_PADDING : spacing.md;
  }

  const paintedDisabled = variant === "primary" && !!disabled;
  const variants = {
    destructive: {
      background: colors.expenseSoft,
      border: undefined,
      label: colors.expense,
    },
    ghost: {
      background: undefined,
      border: undefined,
      label: tone === "expense" ? colors.expense : colors.accentText,
    },
    primary: {
      background: colors.accent,
      border: undefined,
      label: colors.onAccent,
    },
    secondary: {
      background: colors.surfaceRaised,
      border: colors.border,
      label: colors.textPrimary,
    },
  }[variant];
  const background = paintedDisabled
    ? colors.surfaceRaised
    : variants.background;
  const label = paintedDisabled ? colors.textSecondary : variants.label;

  return {
    iconColor: label,
    labelColor: label,
    styles: StyleSheet.create({
      root: {
        alignItems: "center",
        ...(fullWidth ? { alignSelf: "stretch" as const } : {}),
        ...(!fullWidth && variant === "ghost" && inline
          ? { alignSelf: "flex-start" as const }
          : {}),
        borderRadius: size === "sm" ? SMALL_RADIUS : radius.md,
        flexDirection: "row",
        gap: spacing.xs,
        height: HEIGHTS(sizes)[size],
        justifyContent: "center",
        paddingHorizontal: paddingOf(),
        ...(background ? { backgroundColor: background } : {}),
        ...(variants.border
          ? { borderColor: variants.border, borderWidth: 1 }
          : {}),
      },
    }),
  };
}

export default useStyles;
