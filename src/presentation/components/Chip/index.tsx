import { StyleSheet, View } from "react-native";

import Avatar from "@components/Avatar";
import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ChipProps {
  accessibilityLabel?: string;
  /** Spec 177: the person chip (`variant="person"`) shows this person's avatar; `photoUrl` is optional */
  avatarName?: string;
  colorDot?: string;
  count?: number;
  /** Spec 175: a dashed border, the "+ add" chip of a list that can grow */
  dashed?: boolean;
  disabled?: boolean;
  icon?: string;
  label: string;
  onPress: () => void;
  photoUrl?: string;
  selected?: boolean;
  /** Spec 176: 32 px high, the "This week" chip of the Split header; the hit area still reaches 44 px */
  small?: boolean;
  /** Spec 183 `ink`: padding 0 12 instead of 0 14 (the filter chips of the person occurrences dialog) */
  snug?: boolean;
  /** Spec 175: the selected chip is filled with the accent (the unit choice of the rotation), not tinted */
  solid?: boolean;
  /** Spec 182 `ink`: every label is 800, selected or not (the period chips of the history) */
  strong?: boolean;
  /** Spec 175: 40 px high, the roomy chip of a form; the hit area still reaches 44 px */
  tall?: boolean;
  testID?: string;
  /** Spec 178: a 14 px icon after the label (the chevron of the routine filter) */
  trailingIcon?: string;
  /** Spec 177 `person`: the "To whom" chip of the request modal: 44 px pill, avatar 28, padding 0 16 0 8, 14/800, the
   * selected one has a 2 px accent border; disabled is drawn at 45%.
   * Spec 178 `ink`: the owner chip of the week screen: the selected one is filled with the ink (text color) and 800, the
   * others have the line and 700; 13 px text and padding 0 14 (12 px and 0 12 when `small`) */
  /** Spec 178 `ink`: the owner chip of the week screen: the selected one is filled with the ink (the text color) and
   * 800, the others keep the line and 700; 13 px text and padding 0 14 (12 px and 0 12 when `small`) */
  variant?: "add" | "default" | "ink" | "person";
}

const CHIP_HEIGHT = 36;
const CHIP_HEIGHT_SMALL = 32;
const CHIP_HEIGHT_TALL = 40;
const DOT_SIZE = 8;
const INK_PADDING = 14;
const TRAILING_ICON = 14;
const PERSON_HEIGHT = 44;
const PERSON_DISABLED_OPACITY = 0.45;
const PERSON_PADDING_END = 16;
const PERSON_PADDING_START = 8;

function Chip(props: ChipProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const { testID } = props;
  const selected = !!props.selected;
  const person = props.variant === "person";
  const ink = props.variant === "ink";
  const iconName = props.variant === "add" ? "plus" : props.icon;
  const filled = selected && !!props.solid;
  const height = person ? PERSON_HEIGHT : heightOf(props);
  let foreground = colors.textPrimary;
  let background = colors.surface;

  if (ink && selected) {
    foreground = colors.surface;
    background = colors.textPrimary;
  } else if (filled) {
    foreground = colors.onAccent;
    background = colors.accent;
  } else if (selected && !ink) {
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
      borderColor: inkBorder(),
      borderRadius: radius.full,
      borderStyle: props.dashed && !selected ? "dashed" : "solid",
      borderWidth: person && selected ? 2 : 1,
      flexDirection: "row",
      gap: spacing.xs,
      height,
      ...(person
        ? {
            opacity: props.disabled ? PERSON_DISABLED_OPACITY : 1,
            paddingEnd: PERSON_PADDING_END,
            paddingStart: PERSON_PADDING_START,
          }
        : {
            paddingHorizontal:
              ink && !props.small && !props.snug ? INK_PADDING : spacing.sm,
          }),
    },
  });

  function inkBorder(): string {
    if (ink) {
      return selected ? colors.textPrimary : colors.border;
    }

    return selected ? colors.accent : colors.border;
  }

  function textLook(): { size?: number; weight?: "700" | "800" } {
    if (person) {
      return { size: 14, weight: "800" };
    }

    if (ink) {
      return {
        size: props.small ? 12 : 13,
        weight: selected || props.strong ? "800" : "700",
      };
    }

    return {};
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityRole="button"
      dimWhenDisabled={!person}
      disabled={props.disabled}
      focusRadius={radius.full}
      hitSlop={getHitSlop({ height }, sizes.touchTarget)}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={selected}
      style={styles.root}
      testID={testID}
    >
      {person ? (
        <Avatar
          name={props.avatarName ?? props.label}
          photoUrl={props.photoUrl}
          size="xs"
          testID={testID && `${testID}-avatar`}
        />
      ) : null}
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
        {...textLook()}
        value={props.label}
      />
      {props.trailingIcon ? (
        <Icon
          color={foreground}
          name={props.trailingIcon}
          size={TRAILING_ICON}
          testID={testID && `${testID}-trailing`}
        />
      ) : null}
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
