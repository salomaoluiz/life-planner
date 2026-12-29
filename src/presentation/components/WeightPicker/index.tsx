import { useEffect, useRef } from "react";
import { Text as RNText, StyleSheet, View } from "react-native";

import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { isWeb } from "@utils/platform";

export interface WeightPickerProps {
  /** The accessible name of the radio group, "Task weight" */
  accessibilityLabel: string;
  disabled?: boolean;
  /** The five labels, "Very light" .. "Very heavy"; `tiles` draws them under the number */
  labels: string[];
  /** `tiles`: 64 px tiles with the number and its label (web and tablet); `row`: 48 px tiles with the number only (phone,
   * the caller shows the selected label) */
  layout: "row" | "tiles";
  onChange: (weight: number) => void;
  /** The accessible name of one radio, "4 · Heavy" */
  radioLabel: (weight: number) => string;
  /** The group id; each tile is `<testID>.<weight>` */
  testID?: string;
  value: number;
}

interface KeyEvent {
  key: string;
  preventDefault: () => void;
}
// The DOM node behind a web `View`.
interface KeyTarget {
  addEventListener?: (
    type: "keydown",
    listener: (event: KeyEvent) => void,
  ) => void;
  removeEventListener?: (
    type: "keydown",
    listener: (event: KeyEvent) => void,
  ) => void;
}

const WEIGHTS = [1, 2, 3, 4, 5];
const TILE_HEIGHT = { row: 48, tiles: 64 };
const TILE_RADIUS = 12;
const GAP = { row: 6, tiles: 8 };

// Arrow keys move the selection by one inside the 1-5 range; any other key leaves it.
export function nextWeight(value: number, key: string): number {
  if (key === "ArrowRight" || key === "ArrowDown") {
    return Math.min(WEIGHTS.length, value + 1);
  }

  if (key === "ArrowLeft" || key === "ArrowUp") {
    return Math.max(1, value - 1);
  }

  return value;
}

// Spec 176 FR 11: the weight of a task as a `radiogroup` of five tiles (1 very light .. 5 very heavy).
function WeightPicker(props: WeightPickerProps) {
  const { colors, typography } = useKitTheme();
  const groupRef = useRef<View>(null);
  const latest = useRef(props);
  const { layout } = props;

  latest.current = props;

  useEffect(() => {
    const node = groupRef.current as unknown as KeyTarget | null;

    if (!isWeb() || !node?.addEventListener) {
      return undefined;
    }

    function onKeyDown(event: KeyEvent) {
      const { disabled, onChange, value } = latest.current;
      const next = nextWeight(value, event.key);

      if (!disabled && next !== value) {
        event.preventDefault();
        onChange(next);
      }
    }

    node.addEventListener("keydown", onKeyDown);

    return () => node.removeEventListener?.("keydown", onKeyDown);
  }, []);

  const styles = StyleSheet.create({
    group: {
      flexDirection: "row",
      gap: GAP[layout],
    },
    label: {
      ...typography.heading,
      fontSize: 11,
      lineHeight: 13,
      textAlign: "center",
    },
    number: {
      ...typography.heading,
      fontSize: layout === "tiles" ? 18 : 17,
      lineHeight: 22,
    },
    tile: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: TILE_RADIUS,
      borderWidth: 1,
      flex: 1,
      gap: 2,
      height: TILE_HEIGHT[layout],
      justifyContent: "center",
      paddingHorizontal: 4,
    },
    tileSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="radiogroup"
      ref={groupRef}
      style={styles.group}
      testID={props.testID}
    >
      {WEIGHTS.map((weight) => {
        const selected = weight === props.value;
        const color = selected ? colors.onAccent : colors.textPrimary;

        return (
          <Touchable
            accessibilityLabel={props.radioLabel(weight)}
            accessibilityRole="radio"
            checked={selected}
            disabled={props.disabled}
            focusRadius={TILE_RADIUS}
            key={weight}
            minTouchTarget={false}
            onPress={() => props.onChange(weight)}
            selected={selected}
            style={[styles.tile, selected && styles.tileSelected]}
            testID={props.testID && `${props.testID}.${weight}`}
          >
            <RNText style={[styles.number, { color }]}>{weight}</RNText>
            {layout === "tiles" ? (
              <RNText style={[styles.label, { color }]}>
                {props.labels[weight - 1]}
              </RNText>
            ) : null}
          </Touchable>
        );
      })}
    </View>
  );
}

export default WeightPicker;
