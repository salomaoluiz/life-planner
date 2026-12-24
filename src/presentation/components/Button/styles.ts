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

// Spec 179: `row` is the action button of an overdue row: 44 px, radius 12, padding 14 (16 on the primary), 14/800.
const ROW_PADDING = 14;
const ROW_PRIMARY_PADDING = 16;

// Spec 179: `slim` and `slimCompact` are the 40 px buttons of the alert card (padding 14) and of the phone missed rows
// (padding 12): radius 12, 13/800.
const SLIM_HEIGHT = 40;
const SLIM_PADDING = 14;
const SLIM_COMPACT_PADDING = 12;

export type ButtonSize =
  | "detail"
  | "dialog"
  | "lg"
  | "md"
  | "row"
  | "sheet"
  | "slim"
  | "slimCompact"
  | "sm";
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
    row: sizes.touchTarget,
    sheet: SHEET_HEIGHT,
    slim: SLIM_HEIGHT,
    slimCompact: SLIM_HEIGHT,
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

    if (size === "slim") {
      return SLIM_PADDING;
    }

    if (size === "slimCompact") {
      return SLIM_COMPACT_PADDING;
    }

    if (size === "row") {
      return variant === "primary" ? ROW_PRIMARY_PADDING : ROW_PADDING;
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
          size === "sm" ||
          size === "dialog" ||
          size === "detail" ||
          size === "row" ||
          size === "slim" ||
          size === "slimCompact"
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
