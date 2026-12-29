import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ChipProps {
  accessibilityLabel?: string;
  colorDot?: string;
  count?: number;
  /** Spec 175: a dashed border, the "+ add" chip of a list that can grow */
  dashed?: boolean;
  disabled?: boolean;
  icon?: string;
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** Spec 176: 32 px high, the "This week" chip of the Split header; the hit area still reaches 44 px */
  small?: boolean;
  /** Spec 175: the selected chip is filled with the accent (the unit choice of the rotation), not tinted */
  solid?: boolean;
  /** Spec 175: 40 px high, the roomy chip of a form; the hit area still reaches 44 px */
  tall?: boolean;
  testID?: string;
  variant?: "add" | "default";
}

const CHIP_HEIGHT = 36;
const CHIP_HEIGHT_SMALL = 32;
const CHIP_HEIGHT_TALL = 40;
const DOT_SIZE = 8;

function Chip(props: ChipProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const { testID } = props;
  const selected = !!props.selected;
  const iconName = props.variant === "add" ? "plus" : props.icon;
  const filled = selected && !!props.solid;
  const height = heightOf(props);
  let foreground = colors.textPrimary;
  let background = colors.surface;

  if (filled) {
    foreground = colors.onAccent;
    background = colors.accent;
  } else if (selected) {
    foreground = colors.accentText;
    background = colors.accentSoft;
  }

  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.colorDot,
      borderRadius: radius.full,
      height: DOT_SIZE,
      width: DOT_SIZE,
    },
    root: {
      alignItems: "center",
      backgroundColor: background,
      borderColor: selected ? colors.accent : colors.border,
      borderRadius: radius.full,
      borderStyle: props.dashed && !selected ? "dashed" : "solid",
      borderWidth: 1,
      flexDirection: "row",
      gap: spacing.xs,
      height,
      paddingHorizontal: spacing.sm,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityRole="button"
      disabled={props.disabled}
      focusRadius={radius.full}
      hitSlop={getHitSlop({ height }, sizes.touchTarget)}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={selected}
      style={styles.root}
      testID={testID}
    >
      {props.colorDot ? (
        <View style={styles.dot} testID={testID && `${testID}-dot`} />
      ) : null}
      {iconName ? (
        <Icon
          color={foreground}
          name={iconName}
          size={sizes.iconSm}
          testID={testID && `${testID}-icon`}
        />
      ) : null}
      <Text.BodyStrong
        color={foreground}
        numberOfLines={1}
        value={props.label}
      />
      {props.count !== undefined ? (
        <Text.Caption
          color={selected ? foreground : colors.textSecondary}
          testID={testID && `${testID}-count`}
          value={String(props.count)}
        />
      ) : null}
    </Touchable>
  );
}

function heightOf(props: ChipProps): number {
  if (props.small) {
    return CHIP_HEIGHT_SMALL;
  }

  return props.tall ? CHIP_HEIGHT_TALL : CHIP_HEIGHT;
}

export default Chip;
