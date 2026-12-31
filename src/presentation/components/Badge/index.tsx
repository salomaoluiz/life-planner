import { Text as RNText, StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";
import { getFontStyle } from "@presentation/theme/constants/typography";

export interface BadgeProps {
  /** Spoken instead of the label when the label alone says too little (spec 152: "3 attachments") */
  accessibilityLabel?: string;
  /** Drawn before the label in the tone colour (the favorite star, spec 094) */
  icon?: string;
  label: string;
  /** Spec 177: `compact` is the phone row badge (radius 9, padding 3x8, 11/800); with `variant="soft"` it keeps that size */
  /** Spec 179: `tag` is the 22 px list tag (radius 11, padding 0x8, 12/800), `tagCompact` the 20 px phone tag (radius 10, padding 0x7, 11/800), `note` the wrapping alert line (radius 8, padding 4x6, 11/800) */
  /** Spec 180: `notice` is the notice center badge (22 px, radius 11, padding 0x8, 11/800, letter spacing 0.05em, uppercase), `pill` the 32 px type chip (radius 16, padding 0x12, 13/800), `pillCompact` the 28 px sheet chip (radius 14, padding 0x10, 12/800) */
  /** Spec 182: `chip` is the task row chip of the routine detail (28 px, radius 14, padding 0x10, gap 5, 13/800); it also sets `nativeID` so an id lookup finds its label */
  /** Spec 181: `home` is the "Any member" badge of the Home rows on web (22 px, radius 11, padding 0x8, 11/800); the phone one is `tagCompact` (same numbers) */
  size?:
    | "chip"
    | "compact"
    | "default"
    | "home"
    | "note"
    | "notice"
    | "pill"
    | "pillCompact"
    | "tag"
    | "tagCompact";
  /** Spec 180: a struck-through label (a type that is off in the settings) */
  struck?: boolean;
  testID?: string;
  tone?: Tone;
  /** Spec 177: `soft` is the row badge of the Today screen (radius 10, padding 4x10, 12/800) */
  variant?: "default" | "soft";
}

interface ExactBadge {
  fontSize: number;
  /** The gap between the icon and the label in px (default 4) */
  gap?: number;
  height?: number;
  /** Letter spacing in em (the notice badge) */
  letterSpacing?: number;
  paddingHorizontal: number;
  paddingVertical: number;
  radius: number;
  uppercase?: boolean;
  /** The label may wrap to several lines (the alert note) */
  wrap?: boolean;
}

// Spec 177 (artboards "Hoje com pedidos"): the exact numbers of the soft and compact badges.
const SOFT: ExactBadge = {
  fontSize: 12,
  paddingHorizontal: 10,
  paddingVertical: 4,
  radius: 10,
};
const COMPACT: ExactBadge = {
  fontSize: 11,
  paddingHorizontal: 8,
  paddingVertical: 3,
  radius: 9,
};

// Spec 179 (artboards "Atrasadas"): fixed-height tags.
const TAG: ExactBadge = {
  fontSize: 12,
  height: 22,
  paddingHorizontal: 8,
  paddingVertical: 0,
  radius: 11,
};
const TAG_COMPACT: ExactBadge = {
  fontSize: 11,
  height: 20,
  paddingHorizontal: 7,
  paddingVertical: 0,
  radius: 10,
};

// Spec 181 (artboard "Web · Home com o card de Rotinas").
const HOME: ExactBadge = {
  fontSize: 11,
  height: 22,
  paddingHorizontal: 8,
  paddingVertical: 0,
  radius: 11,
};

// Spec 180 (artboards "Central de avisos", "Avisos desta rotina" web and sheet).
const NOTICE: ExactBadge = {
  fontSize: 11,
  height: 22,
  letterSpacing: 0.05,
  paddingHorizontal: 8,
  paddingVertical: 0,
  radius: 11,
  uppercase: true,
};
const PILL: ExactBadge = {
  fontSize: 13,
  height: 32,
  paddingHorizontal: 12,
  paddingVertical: 0,
  radius: 16,
};
const PILL_COMPACT: ExactBadge = {
  fontSize: 12,
  height: 28,
  paddingHorizontal: 10,
  paddingVertical: 0,
  radius: 14,
};

// Spec 182 (artboard "Detalhe da rotina com sequência"): the streak and the rate chips of a task row.
const CHIP: ExactBadge = {
  fontSize: 13,
  gap: 5,
  height: 28,
  paddingHorizontal: 10,
  paddingVertical: 0,
  radius: 14,
};

const NOTE: ExactBadge = {
  fontSize: 11,
  paddingHorizontal: 6,
  paddingVertical: 4,
  radius: 8,
  wrap: true,
};

function Badge(props: BadgeProps) {
  const { colors, fontsLoaded, radius, spacing, typography } = useKitTheme();
  const tone = getToneColors(colors)[props.tone ?? "neutral"];
  const exact = exactOf(props);
  const styles = StyleSheet.create({
    label: exact
      ? {
          ...typography.caption,
          ...getFontStyle("800", fontsLoaded),
          color: tone.foreground,
          fontSize: exact.fontSize,
          lineHeight: Math.round(exact.fontSize * 1.4),
          ...(exact.letterSpacing
            ? { letterSpacing: exact.letterSpacing * exact.fontSize }
            : {}),
          ...(exact.uppercase ? { textTransform: "uppercase" as const } : {}),
          ...(props.struck
            ? { textDecorationLine: "line-through" as const }
            : {}),
        }
      : {
          ...typography.caption,
          color: tone.foreground,
          fontFamily: typography.heading.fontFamily,
          fontWeight: typography.heading.fontWeight,
          ...(props.struck
            ? { textDecorationLine: "line-through" as const }
            : {}),
        },
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: tone.background,
      borderRadius: exact ? exact.radius : radius.full,
      flexDirection: "row",
      gap: exact?.gap ?? spacing.xxs,
      height: exact?.height,
      paddingHorizontal: exact ? exact.paddingHorizontal : spacing.xs,
      paddingVertical: exact ? exact.paddingVertical : spacing.xxs,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      nativeID={props.size === "chip" ? props.testID : undefined}
      style={styles.root}
      testID={props.testID}
    >
      {props.icon ? (
        <Icon
          color={tone.foreground}
          name={props.icon}
          size={exact ? exact.fontSize : typography.caption.fontSize}
          testID={props.testID && `${props.testID}-icon`}
        />
      ) : null}
      <RNText
        numberOfLines={exact?.wrap ? undefined : 1}
        style={styles.label}
        testID={props.testID && `${props.testID}-label`}
      >
        {props.label}
      </RNText>
    </View>
  );
}

function exactOf(props: BadgeProps): ExactBadge | null {
  if (props.size === "chip") {
    return CHIP;
  }

  if (props.size === "home") {
    return HOME;
  }

  if (props.size === "notice") {
    return NOTICE;
  }

  if (props.size === "pill") {
    return PILL;
  }

  if (props.size === "pillCompact") {
    return PILL_COMPACT;
  }

  if (props.size === "tag") {
    return TAG;
  }

  if (props.size === "note") {
    return NOTE;
  }

  if (props.size === "tagCompact") {
    return TAG_COMPACT;
  }

  if (props.size === "compact") {
    return COMPACT;
  }

  return props.variant === "soft" ? SOFT : null;
}

export default Badge;
