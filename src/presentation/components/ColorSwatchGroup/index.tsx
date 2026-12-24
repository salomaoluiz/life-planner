import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ColorSwatchGroupProps {
  customLabel?: string;
  label: string;
  onChange: (value: string) => void;
  onCustomPress?: () => void;
  options: { label: string; value: string }[];
  testID?: string;
  value: string;
  /** Spec 184 `ring` (artboard "Web · Nova rotina"): 36 px circles that carry a 3 px ring (the ink when selected, the surface
   * otherwise) and no check, 10 px apart; the default is the 44 px ring with a check */
  variant?: "default" | "ring";
}

const SWATCH = 36;
const RING_VARIANT = { gap: 10, ring: 3 };
// 36 px circle, 44 px touch target.
const RING_HIT_SLOP = { bottom: 4, left: 4, right: 4, top: 4 };
const RING = 2;
const CHECK = 16;

function ColorSwatchGroup(props: ColorSwatchGroupProps) {
  const { colors, radius, spacing } = useKitTheme();
  const isCustom = !props.options.some((option) =>
    sameColor(option.value, props.value),
  );
  function swatchFill(color: string) {
    return StyleSheet.create({ fill: { backgroundColor: color } }).fill;
  }

  const styles = StyleSheet.create({
    group: { gap: spacing.xs },
    ring: {
      alignItems: "center",
      borderRadius: radius.full,
      height: SWATCH + RING * 4,
      justifyContent: "center",
      width: SWATCH + RING * 4,
    },
    ringSelected: { borderColor: colors.accent, borderWidth: RING },
    swatch: {
      alignItems: "center",
      borderRadius: radius.full,
      height: SWATCH,
      justifyContent: "center",
      width: SWATCH,
    },
    swatchCustom: {
      backgroundColor: colors.surfaceRaised,
      borderColor: colors.border,
      borderWidth: 1,
    },
    wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xxs },
    wrapRing: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: RING_VARIANT.gap,
    },
  });
  const ringed = props.variant === "ring";

  function ringCircle(color: string, selected: boolean) {
    return StyleSheet.create({
      circle: {
        backgroundColor: color,
        borderColor: selected ? colors.textPrimary : colors.surface,
        borderRadius: radius.full,
        borderWidth: RING_VARIANT.ring,
        height: SWATCH,
        width: SWATCH,
      },
    }).circle;
  }

  return (
    <View style={styles.group} testID={props.testID}>
      <Text.Caption value={props.label} />
      <View style={ringed ? styles.wrapRing : styles.wrap}>
        {props.options.map((option) => {
          const selected = sameColor(option.value, props.value);

          if (ringed) {
            return (
              <Touchable
                accessibilityLabel={option.label}
                accessibilityRole={"radio"}
                focusRadius={radius.full}
                hitSlop={RING_HIT_SLOP}
                key={option.value}
                minTouchTarget={false}
                onPress={() => props.onChange(option.value)}
                selected={selected}
                style={ringCircle(option.value, selected)}
                testID={`${props.testID}-swatch-${option.value}`}
              >
                <View />
              </Touchable>
            );
          }

          return (
            <Touchable
              accessibilityLabel={option.label}
              accessibilityRole={"radio"}
              focusRadius={radius.full}
              key={option.value}
              onPress={() => props.onChange(option.value)}
              selected={selected}
              style={[styles.ring, selected && styles.ringSelected]}
              testID={`${props.testID}-swatch-${option.value}`}
            >
              <View style={[styles.swatch, swatchFill(option.value)]}>
                {selected && (
                  <Icon color={colors.onAccent} name={"check"} size={CHECK} />
                )}
              </View>
            </Touchable>
          );
        })}
        {props.onCustomPress && (
          <Touchable
            accessibilityLabel={props.customLabel}
            accessibilityRole={"radio"}
            focusRadius={radius.full}
            onPress={props.onCustomPress}
            selected={isCustom}
            style={[styles.ring, isCustom && styles.ringSelected]}
            testID={`${props.testID}-custom`}
          >
            <View
              style={[
                styles.swatch,
                isCustom ? swatchFill(props.value) : styles.swatchCustom,
              ]}
            >
              <Icon
                color={isCustom ? colors.onAccent : colors.textSecondary}
                name={isCustom ? "check" : "palette-outline"}
                size={CHECK}
              />
            </View>
          </Touchable>
        )}
      </View>
    </View>
  );
}

function sameColor(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase();
}

export default ColorSwatchGroup;
