import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface TargetBarProps {
  accessibilityLabel: string;
  /** A data colour (the class of an asset in the investments charts), not a theme token */
  color: string;
  /** 0..1, clamped: where the target marker sits */
  target: number;
  testID?: string;
  /** 0..1, clamped: the filled share */
  value: number;
}

const HEIGHT = 12;
const MARK_WIDTH = 2;

function clamp(value: number) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

// Spec 139: the current share of a class (filled) against its target (a marker). The numbers sit next to it as text,
// so the bar never carries the meaning by colour alone.
function TargetBar(props: TargetBarProps) {
  const { colors, radius } = useKitTheme();
  const styles = StyleSheet.create({
    fill: {
      backgroundColor: props.color,
      borderRadius: radius.sm,
      bottom: 0,
      left: 0,
      position: "absolute",
      top: 0,
      width: `${clamp(props.value) * 100}%`,
    },
    mark: {
      backgroundColor: colors.textPrimary,
      bottom: -3,
      left: `${clamp(props.target) * 100}%`,
      position: "absolute",
      top: -3,
      width: MARK_WIDTH,
    },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sm,
      height: HEIGHT,
      position: "relative",
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{
        max: 100,
        min: 0,
        now: Math.round(clamp(props.value) * 100),
      }}
      style={styles.track}
      testID={props.testID}
    >
      <View
        style={styles.fill}
        testID={props.testID && `${props.testID}-fill`}
      />
      <View
        style={styles.mark}
        testID={props.testID && `${props.testID}-mark`}
      />
    </View>
  );
}

export default TargetBar;
