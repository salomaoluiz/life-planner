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
  size?: "compact" | "default" | "note" | "tag" | "tagCompact";
  testID?: string;
  tone?: Tone;
  /** Spec 177: `soft` is the row badge of the Today screen (radius 10, padding 4x10, 12/800) */
  variant?: "default" | "soft";
}

interface ExactBadge {
  fontSize: number;
  height?: number;
  paddingHorizontal: number;
  paddingVertical: number;
  radius: number;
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
        }
      : {
          ...typography.caption,
          color: tone.foreground,
          fontFamily: typography.heading.fontFamily,
          fontWeight: typography.heading.fontWeight,
        },
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: tone.background,
      borderRadius: exact ? exact.radius : radius.full,
      flexDirection: "row",
      gap: spacing.xxs,
      height: exact?.height,
      paddingHorizontal: exact ? exact.paddingHorizontal : spacing.xs,
      paddingVertical: exact ? exact.paddingVertical : spacing.xxs,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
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
