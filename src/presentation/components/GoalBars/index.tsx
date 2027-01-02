import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface GoalBar {
  key: string;
  reached: boolean;
  /** What the screen reader says for this day (the hidden table row) */
  spoken: string;
  /** Absent = no bar (a skipped or not due day) */
  value?: number;
}

export interface GoalBarsProps {
  accessibilityLabel: string;
  /** The dashed average line; absent = none */
  average?: number;
  bars: GoalBar[];
  /** The solid goal line */
  goal: number;
  height: number;
  tableLabel: string;
  testID?: string;
}

const GAP = 3;

// Spec 191 FR 19 (artboard "Web · Histórico, Semana e card da Home"): one bar per day on a common scale, green when the
// day reached its goal and amber otherwise, a solid goal line and a dashed average line. It is one labelled image; a hidden
// list says every day to screen readers.
function GoalBars(props: GoalBarsProps) {
  const { colors, radius } = useKitTheme();
  const top = Math.max(
    props.goal,
    props.average ?? 0,
    ...props.bars.map((bar) => bar.value ?? 0),
  );
  const styles = StyleSheet.create({
    average: {
      borderColor: colors.textSecondary,
      borderStyle: "dashed",
      borderTopWidth: 2,
      left: 0,
      position: "absolute",
      right: 0,
    },
    axis: {
      alignItems: "flex-end",
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      gap: GAP,
      height: props.height,
    },
    goal: {
      borderTopColor: colors.textPrimary,
      borderTopWidth: 2,
      left: 0,
      position: "absolute",
      right: 0,
    },
    hidden: { height: 1, overflow: "hidden", position: "absolute", width: 1 },
    root: { height: props.height },
    slot: { flex: 1, justifyContent: "flex-end" },
  });

  function at(value: number): number {
    return top > 0 ? (value / top) * props.height : 0;
  }

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="image"
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.axis}>
        {props.bars.map((bar) => (
          <View key={bar.key} style={styles.slot}>
            {bar.value === undefined ? null : (
              <View
                style={{
                  backgroundColor: bar.reached ? colors.income : colors.warning,
                  borderTopLeftRadius: radius.sm / 3,
                  borderTopRightRadius: radius.sm / 3,
                  height: at(bar.value),
                }}
                testID={props.testID && `${props.testID}-bar-${bar.key}`}
              />
            )}
          </View>
        ))}
      </View>
      <View
        pointerEvents="none"
        style={[styles.goal, { bottom: at(props.goal) }]}
        testID={props.testID && `${props.testID}-goal`}
      />
      {props.average === undefined ? null : (
        <View
          pointerEvents="none"
          style={[styles.average, { bottom: at(props.average) }]}
          testID={props.testID && `${props.testID}-average`}
        />
      )}
      <View accessibilityLabel={props.tableLabel} style={styles.hidden}>
        {props.bars.map((bar) => (
          <Text.Caption key={bar.key} value={bar.spoken} />
        ))}
      </View>
    </View>
  );
}

export default GoalBars;
