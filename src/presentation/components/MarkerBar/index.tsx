import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface MarkerBarProps {
  /** Spec 183: the exact fill colour of a routine (its own colour); wins over `tone` */
  color?: string;
  /** 0..1, clamped: the share of the track that is filled */
  fillRatio: number;
  /** Track height in px: 12 (planned load, web), 10 (planned load, phone) or 6 (done load). @default 12 */
  height?: number;
  /** The accessible text value of the bar ("21 points, average 11.3"); the meaning is never only the colour */
  label: string;
  /** 0..1, clamped: where the vertical marker (the family average) stands; no marker when absent */
  markerRatio?: number;
  testID?: string;
  /** `planned`: the accent of a load still to do; `done`: the green of what is done (spec 176); `accent`, `income` and
   * `warning` are the fill of a person card (spec 183) */
  tone?: "accent" | "done" | "income" | "planned" | "warning";
}

const DEFAULT_HEIGHT = 12;
const MARKER_WIDTH = 2;
const MARKER_OVERFLOW = 3;

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

// Spec 176: a rounded bar with an optional vertical tick (the average of the family) on top of the track.
function MarkerBar(props: MarkerBarProps) {
  const { colors } = useKitTheme();
  const height = props.height ?? DEFAULT_HEIGHT;
  const fill = clamp(props.fillRatio);
  const fillColor = {
    accent: colors.accent,
    done: colors.income,
    income: colors.income,
    planned: colors.accent,
    warning: colors.warning,
  }[props.tone ?? "planned"];
  const styles = StyleSheet.create({
    fill: {
      backgroundColor: props.color ?? fillColor,
      borderRadius: height / 2,
      height,
      width: `${fill * 100}%`,
    },
    marker: {
      backgroundColor: colors.textPrimary,
      height: height + MARKER_OVERFLOW * 2,
      left: `${clamp(props.markerRatio ?? 0) * 100}%`,
      position: "absolute",
      top: -MARKER_OVERFLOW,
      width: MARKER_WIDTH,
    },
    root: { position: "relative" },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: height / 2,
      height,
      overflow: "hidden",
    },
  });

  return (
    <View
      accessibilityLabel={props.label}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: 100, min: 0, now: Math.round(fill * 100) }}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.track}>
        <View
          style={styles.fill}
          testID={props.testID && `${props.testID}-fill`}
        />
      </View>
      {props.markerRatio === undefined ? null : (
        <View
          style={styles.marker}
          testID={props.testID && `${props.testID}-marker`}
        />
      )}
    </View>
  );
}

export default MarkerBar;
