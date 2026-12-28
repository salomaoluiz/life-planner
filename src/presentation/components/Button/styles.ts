import { StyleSheet } from "react-native";

import { dangerLine } from "@components/utils/dangerLine";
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

// Spec 184 (the template dialogs): `footer` is the footer button of a dialog (44 px, radius 12, padding 18, 20 on the primary,
// 14/800), `card` the "Use template" button of a card (36 px, radius 10, padding 14, 13/800), `adjust` the "Adjust" button of
// a task row (36 px, radius 10, padding 12, 13/800), `pick` the "Use" button of a template of the choose step (40 px, radius
// 12, padding 16, 14/800) and `cta` the full-width button of the phone sheet footer (48 px, radius 14, 15/800).
const FOOTER_PADDING = 18;
const FOOTER_PRIMARY_PADDING = 20;
const CARD_PADDING = 14;
const ADJUST_PADDING = 12;
const PICK_PADDING = 16;
const CARD_HEIGHT = 36;
const PICK_HEIGHT = 40;
const CTA_HEIGHT = 48;
const CARD_RADIUS = 10;
const CTA_RADIUS = 14;

// Spec 185 (artboards "Manutenção"): `mark` is the "Mark done" button of a maintenance row (40 px, radius 10, padding 14, 13/800)
// and `markCompact` the "Rooms" button of the phone header (40 px, radius 10, padding 12, 13/800).
const MARK_HEIGHT = 40;
const MARK_PADDING = 14;
const MARK_COMPACT_PADDING = 12;
const LIST_PRIMARY_PADDING = 16;

// Spec 187 (artboard "Web · Rotina Gastos" modal): `link` is the footer button of the link dialog (44 px, radius 10, padding 18, 20 on
// the primary, 14/800); the phone sheet uses `dialog` (48 px, radius 12, 15/800) full width.
// Spec 187 (artboard "Web · Rotina Gastos", list card header): `listAction` is the 40 px, radius 10 button of the card header, the
// "+ Link expenses" primary (padding 16, 13/800 with `strong`) and the month outline button (padding 12, 13/700).
export type ButtonSize =
  | "adjust"
  | "card"
  | "cta"
  | "detail"
  | "dialog"
  | "footer"
  | "lg"
  | "link"
  | "listAction"
  | "mark"
  | "markCompact"
  | "md"
  | "pick"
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
    adjust: CARD_HEIGHT,
    card: CARD_HEIGHT,
    cta: CTA_HEIGHT,
    detail: sizes.touchTarget,
    dialog: sizes.buttonHeight,
    footer: sizes.touchTarget,
    lg: sizes.buttonHeight + 6,
    link: sizes.touchTarget,
    listAction: MARK_HEIGHT,
    mark: MARK_HEIGHT,
    markCompact: MARK_HEIGHT,
    md: sizes.buttonHeight,
    pick: PICK_HEIGHT,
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

    if (size === "footer" || size === "link") {
      return variant === "primary" ? FOOTER_PRIMARY_PADDING : FOOTER_PADDING;
    }

    if (size === "card") {
      return CARD_PADDING;
    }

    if (size === "adjust") {
      return ADJUST_PADDING;
    }

    if (size === "pick" || size === "cta") {
      return PICK_PADDING;
    }

    if (size === "listAction") {
      return variant === "primary"
        ? LIST_PRIMARY_PADDING
        : MARK_COMPACT_PADDING;
    }

    if (size === "mark") {
      return MARK_PADDING;
    }

    if (size === "markCompact") {
      return MARK_COMPACT_PADDING;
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
    // Spec 185 `tone="expense"`: the Delete of a room row (a soft red line and the expense label).
    outline: {
      background: colors.surface,
      border: tone === "expense" ? dangerLine(colors) : colors.border,
      label: tone === "expense" ? colors.expense : colors.textPrimary,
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
        borderRadius: cornerOf(),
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

  function cornerOf() {
    if (
      size === "card" ||
      size === "adjust" ||
      size === "link" ||
      size === "listAction" ||
      size === "mark" ||
      size === "markCompact"
    ) {
      return CARD_RADIUS;
    }

    if (size === "cta") {
      return CTA_RADIUS;
    }

    return size === "sm" ||
      size === "dialog" ||
      size === "detail" ||
      size === "footer" ||
      size === "pick" ||
      size === "row" ||
      size === "slim" ||
      size === "slimCompact"
      ? SMALL_RADIUS
      : radius.md;
  }
}

export default useStyles;
