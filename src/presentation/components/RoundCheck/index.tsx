import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RoundCheckProps {
  /** Spoken name of the action: "Mark Dishes as done" on an open circle, "Undo Dishes" on a marked one */
  accessibilityLabel: string;
  /** Spec 178: only the circle, no button (a row that is itself the button draws it) */
  decorative?: boolean;
  /** Spec 178: the circle size in px (24 on the phone week rows); 30 by default */
  diameter?: number;
  /** Dimmed and not pressable (a read-only family) */
  disabled?: boolean;
  /** Spec 181: the check glyph size in px (18 on the Home rows); 16 by default */
  glyph?: number;
  onPress?: () => void;
  /** `pending` a grey ring, `overdue` a red ring, `done` filled with a check, `skipped` grey with a dash */
  state: "done" | "overdue" | "pending" | "skipped";
  testID?: string;
}

const SIZE = 30;
const RING = 2;
const GLYPH = 16;
const MIN_TARGET = 44;

/** Spec 174: the round check button of an occurrence (30 px circle, 44 px hit area); the state is never only color.
 * Fix 17: the pressable box is the circle itself (no min target), the 44 px comes from `hitSlop`, so hover and focus are circles.
 * Spec 181: from 44 px up the circle is the target itself, so no extra hit area is added. */
function RoundCheck(props: RoundCheckProps) {
  const { colors } = useKitTheme();
  const size = props.diameter ?? SIZE;
  const glyph = props.glyph ?? GLYPH;
  const hit = Math.max(0, Math.ceil((MIN_TARGET - size) / 2));
  const filled = props.state === "done";
  const skipped = props.state === "skipped";
  const ring = {
    done: colors.income,
    overdue: colors.expense,
    pending: colors.textSecondary,
    skipped: colors.border,
  }[props.state];
  const fill = skipped ? colors.surfaceRaised : colors.surface;
  const styles = StyleSheet.create({
    circle: {
      alignItems: "center",
      backgroundColor: filled ? colors.income : fill,
      borderColor: ring,
      borderRadius: size / 2,
      borderWidth: RING,
      height: size,
      justifyContent: "center",
      width: size,
    },
  });
  const circle = (
    <View
      style={styles.circle}
      testID={props.decorative ? props.testID : undefined}
    >
      {filled ? (
        <Icon color={colors.onAccent} name="check" size={glyph} />
      ) : null}
      {skipped ? (
        <Icon color={colors.textSecondary} name="minus" size={glyph} />
      ) : null}
    </View>
  );

  if (props.decorative) {
    return circle;
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      disabled={props.disabled}
      focusRadius={size / 2}
      hitSlop={{ bottom: hit, left: hit, right: hit, top: hit }}
      minTouchTarget={false}
      onPress={props.onPress}
      testID={props.testID}
    >
      {circle}
    </Touchable>
  );
}

export default RoundCheck;
