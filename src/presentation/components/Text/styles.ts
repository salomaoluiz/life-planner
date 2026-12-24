import { Platform, TextStyle } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";
import { getFontStyle } from "@presentation/theme/constants/typography";

import { TextMode, TextProps, TextTone } from "./types";

// Spec 177: the line height of an exact `size` (13 -> 18, 14 -> 20, 16 -> 22 like the scale).
const LINE_HEIGHT_RATIO = 1.4;

export function useTextStyle(mode: TextMode, props: TextProps): TextStyle {
  const { colors, fontsLoaded, typography } = useKitTheme();

  const toneColors: Record<TextTone, string> = {
    accent: colors.accentText,
    expense: colors.expense,
    income: colors.income,
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    warning: colors.warning,
  };
  const defaultTone: TextTone =
    mode === TextMode.Caption ? "secondary" : "primary";

  return {
    ...typography[mode],
    ...(props.size
      ? {
          fontSize: props.size,
          lineHeight:
            props.lineHeight ?? Math.round(props.size * LINE_HEIGHT_RATIO),
        }
      : {}),
    ...(props.weight ? getFontStyle(props.weight, fontsLoaded) : {}),
    color: props.color ?? toneColors[props.tone ?? defaultTone],
    ...(props.bold ? { fontWeight: "bold" } : {}),
    ...(props.monospace
      ? {
          fontFamily: Platform.select({
            android: "monospace",
            default: "Menlo",
          }),
        }
      : {}),
    ...(props.tabular ? { fontVariant: ["tabular-nums"] } : {}),
    ...(mode === TextMode.Overline ? { textTransform: "uppercase" } : {}),
    textAlign: props.align ?? props.textAlign,
  };
}
