import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface WeekdayPickerOption {
  /** Full name of the day, read by screen readers (the circle shows the initial) */
  accessibilityLabel: string;
  /** Letter drawn in the circle */
  label: string;
  testID?: string;
  /** ISO weekday: 1 = Monday ... 7 = Sunday */
  value: number;
}

export interface WeekdayPickerProps {
  disabled?: boolean;
  onChange: (value: number[]) => void;
  options: WeekdayPickerOption[];
  testID?: string;
  value: number[];
}

const CIRCLE = 40;

// Seven round toggles, one per weekday (spec 173): selected days are filled with the accent color.
function WeekdayPicker(props: WeekdayPickerProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    circle: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.full,
      borderWidth: 1,
      height: CIRCLE,
      justifyContent: "center",
      width: CIRCLE,
    },
    circleOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  });

  function toggle(day: number) {
    props.onChange(
      props.value.includes(day)
        ? props.value.filter((item) => item !== day)
        : [...props.value, day].sort((a, b) => a - b),
    );
  }

  return (
    <View style={styles.row} testID={props.testID}>
      {props.options.map((option) => {
        const on = props.value.includes(option.value);

        return (
          <Touchable
            accessibilityLabel={option.accessibilityLabel}
            accessibilityRole="button"
            disabled={props.disabled}
            focusRadius={radius.full}
            hitSlop={getHitSlop(
              { height: CIRCLE, width: CIRCLE },
              sizes.touchTarget,
            )}
            key={option.value}
            minTouchTarget={false}
            onPress={() => toggle(option.value)}
            selected={on}
            style={[styles.circle, on && styles.circleOn]}
            testID={
              option.testID ??
              (props.testID && `${props.testID}-${option.value}`)
            }
          >
            <Text.BodyStrong
              color={on ? colors.onAccent : colors.textPrimary}
              value={option.label}
            />
          </Touchable>
        );
      })}
    </View>
  );
}

export default WeekdayPicker;
