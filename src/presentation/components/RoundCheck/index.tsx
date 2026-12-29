import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RoundCheckProps {
  /** Spoken name of the action: "Mark Dishes as done" on an open circle, "Undo Dishes" on a marked one */
  accessibilityLabel: string;
  /** Dimmed and not pressable (a read-only family) */
  disabled?: boolean;
  onPress?: () => void;
  /** `pending` a grey ring, `overdue` a red ring, `done` filled with a check, `skipped` grey with a dash */
  state: "done" | "overdue" | "pending" | "skipped";
  testID?: string;
}

const SIZE = 30;
const RING = 2;
const GLYPH = 16;
const HIT = 7;

/** Spec 174: the round check button of an occurrence (30 px circle, 44 px hit area); the state is never only color. */
function RoundCheck(props: RoundCheckProps) {
  const { colors } = useKitTheme();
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
      borderRadius: SIZE / 2,
      borderWidth: RING,
      height: SIZE,
      justifyContent: "center",
      width: SIZE,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      disabled={props.disabled}
      focusRadius={SIZE / 2}
      hitSlop={{ bottom: HIT, left: HIT, right: HIT, top: HIT }}
      onPress={props.onPress}
      testID={props.testID}
    >
      <View style={styles.circle}>
        {filled ? (
          <Icon color={colors.onAccent} name="check" size={GLYPH} />
        ) : null}
        {skipped ? (
          <Icon color={colors.textSecondary} name="minus" size={GLYPH} />
        ) : null}
      </View>
    </Touchable>
  );
}

export default RoundCheck;
