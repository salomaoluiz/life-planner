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
  size?: "compact" | "default";
  testID?: string;
  tone?: Tone;
  /** Spec 177: `soft` is the row badge of the Today screen (radius 10, padding 4x10, 12/800) */
  variant?: "default" | "soft";
}

// Spec 177 (artboards "Hoje com pedidos"): the exact numbers of the soft and compact badges.
const SOFT = {
  fontSize: 12,
  paddingHorizontal: 10,
  paddingVertical: 4,
  radius: 10,
};
const COMPACT = {
  fontSize: 11,
  paddingHorizontal: 8,
  paddingVertical: 3,
  radius: 9,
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
        numberOfLines={1}
        style={styles.label}
        testID={props.testID && `${props.testID}-label`}
      >
        {props.label}
      </RNText>
    </View>
  );
}

function exactOf(props: BadgeProps) {
  if (props.size === "compact") {
    return COMPACT;
  }

  return props.variant === "soft" ? SOFT : null;
}

export default Badge;
