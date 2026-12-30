import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface TintLinkProps {
  /** Draws a trailing chevron (a line that opens a screen) */
  chevron?: boolean;
  /** The tinted row is narrower on the phone: min 48 px, radius 12, padding 0x12, gap 10, 8 px dot (web: 52, 14, 14, 12, 10) */
  compact?: boolean;
  label: string;
  /** Before the label: a colored dot (a week goal) or an icon name (a line that needs the user) */
  leading?: { kind: "dot"; tint: string } | { kind: "icon"; name: string };
  onPress: () => void;
  testID?: string;
  /** `neutral` the page surface, `warning` the soft warning (overdue), `accent` the soft accent (swap requests) */
  tone: "accent" | "neutral" | "warning";
  /** Right text, e.g. "2 of 3" */
  trailing?: string;
}

const ICON = 18;
const DOT_WEB = 10;
const DOT_PHONE = 8;
const WEB = { gap: 12, minHeight: 52, padding: 14, radius: 14 };
const PHONE = { gap: 10, minHeight: 48, padding: 12, radius: 12 };

/** Spec 181: a full-width tinted link row of the Home card (week goal, overdue, swap requests). Text 14/800 in the tone
 * ink; the whole row is the target. */
function TintLink(props: TintLinkProps) {
  const { colors } = useKitTheme();
  const exact = props.compact ? PHONE : WEB;
  const dot = props.compact ? DOT_PHONE : DOT_WEB;
  const palette = {
    accent: { background: colors.accentSoft, ink: colors.accentText },
    neutral: { background: colors.background, ink: colors.textPrimary },
    warning: { background: colors.warningSoft, ink: colors.warning },
  }[props.tone];
  const styles = StyleSheet.create({
    dot: {
      backgroundColor:
        props.leading?.kind === "dot" ? props.leading.tint : undefined,
      borderRadius: dot / 2,
      height: dot,
      width: dot,
    },
    label: { flex: 1 },
    root: {
      alignItems: "center",
      backgroundColor: palette.background,
      borderRadius: exact.radius,
      flexDirection: "row",
      gap: exact.gap,
      minHeight: exact.minHeight,
      paddingHorizontal: exact.padding,
    },
  });

  return (
    <Touchable
      accessibilityLabel={
        props.trailing ? `${props.label} ${props.trailing}` : props.label
      }
      accessibilityRole="link"
      focusRadius={exact.radius}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      {props.leading?.kind === "dot" ? (
        <View
          style={styles.dot}
          testID={props.testID && `${props.testID}-dot`}
        />
      ) : null}
      {props.leading?.kind === "icon" ? (
        <Icon color={palette.ink} name={props.leading.name} size={ICON} />
      ) : null}
      <View style={styles.label}>
        <Text.Body
          color={palette.ink}
          numberOfLines={2}
          size={14}
          value={props.label}
          weight="800"
        />
      </View>
      {props.trailing ? (
        <Text.Body
          size={14}
          tone="secondary"
          value={props.trailing}
          weight="800"
        />
      ) : null}
      {props.chevron ? (
        <Icon color={palette.ink} name="chevron-right" size={ICON} />
      ) : null}
    </Touchable>
  );
}

export default TintLink;
