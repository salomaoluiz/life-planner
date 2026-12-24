import { StyleSheet } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

// Spec 176: the small button of a card row (the Apply of a suggestion): 44 px high, radius 12, padding 18.
const SMALL_PADDING = 18;
const SMALL_RADIUS = 12;

// Spec 177: `dialog` is the footer button of the request dialogs (48 px, radius 12, padding 24; 20 for the outline Cancel)
// and `sheet` the full-width send button of the phone sheet (52 px, radius 14).
const DIALOG_PADDING = 24;
const DIALOG_OUTLINE_PADDING = 20;
const SHEET_HEIGHT = 52;

// Spec 178: `detail` is the action button of the week detail bar and sheet: 44 px, radius 12, padding 16 (18 on the primary).
const DETAIL_PADDING = 16;

export type ButtonSize = "detail" | "dialog" | "lg" | "md" | "sheet" | "sm";
export type ButtonVariant =
  | "destructive"
  | "ghost"
  | "outline"
  | "primary"
  | "secondary";

function HEIGHTS(sizes: { buttonHeight: number; touchTarget: number }) {
  return {
    detail: sizes.touchTarget,
    dialog: sizes.buttonHeight,
    lg: sizes.buttonHeight + 6,
    md: sizes.buttonHeight,
    sheet: SHEET_HEIGHT,
    sm: sizes.touchTarget,
  };
}

function useStyles(
  variant: ButtonVariant,
  size: ButtonSize,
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

    if (size === "dialog") {
      return variant === "outline" ? DIALOG_OUTLINE_PADDING : DIALOG_PADDING;
    }

    if (size === "detail") {
      return variant === "primary" ? SMALL_PADDING : DETAIL_PADDING;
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
    outline: {
      background: colors.surface,
      border: colors.border,
      label: colors.textPrimary,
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
        borderRadius:
          size === "sm" || size === "dialog" || size === "detail"
            ? SMALL_RADIUS
            : radius.md,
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
