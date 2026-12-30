import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  findNodeHandle,
  StyleSheet,
  View,
} from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { isWeb } from "@utils/platform";

export interface SegmentedControlProps {
  accessibilityLabel: string;
  /** Spec 177: the dialog segmented of the request modal: track radius 12, segments 40 px high with radius 9, 14/800 */
  dense?: boolean;
  disabled?: boolean;
  /** Spec 170: when this number changes (and is above 0) the control takes the keyboard / screen reader focus */
  focusToken?: number;
  onChange: (value: string) => void;
  // Called when the already selected segment is pressed again (e.g. to reopen the Custom period sheet)
  onSelectedPress?: (value: string) => void;
  options: {
    label: string;
    testID?: string;
    tone?: SegmentTone;
    value: string;
  }[];
  testID?: string;
  value: string;
}

// The DOM node behind a web `View`.
interface FocusableDomNode {
  querySelector?: (selector: string) => null | { focus?: () => void };
}

type SegmentTone = "accent" | "expense" | "income";

const DENSE_SEGMENT_HEIGHT = 40;
const DENSE_SEGMENT_RADIUS = 9;
const DENSE_TRACK_RADIUS = 12;

function SegmentedControl(props: SegmentedControlProps) {
  const { colors, isDark, radius, sizes, spacing } = useKitTheme();
  const { focusToken, testID } = props;
  const trackRef = useRef<View>(null);

  useEffect(() => {
    if (!focusToken || focusToken <= 0) {
      return;
    }

    if (isWeb()) {
      const node = trackRef.current as unknown as FocusableDomNode | null;

      node?.querySelector?.('[role="tab"]')?.focus?.();

      return;
    }

    const handle = findNodeHandle(trackRef.current);

    if (handle) {
      AccessibilityInfo.setAccessibilityFocus(handle);
    }
  }, [focusToken]);

  const toneColors: Record<SegmentTone, string> = {
    accent: colors.accentText,
    expense: colors.expense,
    income: colors.income,
  };
  function selectedColor(tone: SegmentTone = "accent") {
    return isDark && tone === "accent" ? colors.textPrimary : toneColors[tone];
  }
  const styles = StyleSheet.create({
    segment: {
      alignItems: "center",
      borderRadius: props.dense ? DENSE_SEGMENT_RADIUS : radius.sm,
      flexBasis: "auto",
      flexGrow: 1,
      flexShrink: 0,
      justifyContent: "center",
      minHeight: props.dense
        ? DENSE_SEGMENT_HEIGHT
        : sizes.touchTarget - spacing.xs,
      paddingHorizontal: spacing.sm,
    },
    selected: {
      backgroundColor: isDark ? colors.surfaceRaised : colors.surface,
      // Dark: the raised fill alone barely differs from the track, so the segment gets an edge.
      ...(isDark ? { borderColor: colors.border, borderWidth: 1 } : {}),
      shadowColor: colors.scrim,
      shadowOffset: { height: 1, width: 0 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    },
    track: {
      backgroundColor: isDark ? colors.surface : colors.surfaceRaised,
      borderRadius: props.dense ? DENSE_TRACK_RADIUS : radius.md,
      flexDirection: "row",
      gap: spacing.xxs,
      padding: spacing.xxs,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="tablist"
      nativeID={testID}
      ref={trackRef}
      style={styles.track}
      testID={testID}
    >
      {props.options.map((option) => {
        const selected = option.value === props.value;
        return (
          <Touchable
            accessibilityLabel={option.label}
            accessibilityRole="tab"
            disabled={props.disabled}
            focusRadius={radius.sm}
            key={option.value}
            minTouchTarget={false}
            onPress={() =>
              selected
                ? props.onSelectedPress?.(option.value)
                : props.onChange(option.value)
            }
            selected={selected}
            style={[styles.segment, selected && styles.selected]}
            testID={option.testID ?? (testID && `${testID}-${option.value}`)}
          >
            <Text.BodyStrong
              color={
                selected ? selectedColor(option.tone) : colors.textSecondary
              }
              numberOfLines={1}
              {...(props.dense ? { size: 14, weight: "800" as const } : {})}
              testID={testID && `${testID}-${option.value}-label`}
              value={option.label}
            />
          </Touchable>
        );
      })}
    </View>
  );
}

export default SegmentedControl;
