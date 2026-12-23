import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface ProgressBarProps {
  accessibilityLabel: string;
  /** 0..1, clamped: a thin mark on the track (spec 132: the job share of a quota) */
  markAt?: number;
  /** 0..1, clamped */
  progress: number;
  testID?: string;
  /** `income`: a goal met or on its way, the green of Today's progress (spec 174); `warning`: near or over a limit (spec 170); the meaning is always also in a text next to the bar */
  tone?: "accent" | "expense" | "income" | "warning";
}

const HEIGHT = 8;
const MARK_WIDTH = 2;
const MARK_OVERFLOW = 4;

function ProgressBar(props: ProgressBarProps) {
  const { colors, radius } = useKitTheme();
  const clamped = Number.isFinite(props.progress)
    ? Math.min(1, Math.max(0, props.progress))
    : 0;
  const percent = Math.round(clamped * 100);
  const clampedMark = Math.min(1, Math.max(0, props.markAt ?? 0));
  const styles = StyleSheet.create({
    fill: {
      backgroundColor: {
        accent: colors.accent,
        expense: colors.expense,
        income: colors.income,
        warning: colors.warning,
      }[props.tone ?? "accent"],
      borderRadius: radius.full,
      height: HEIGHT,
      width: `${percent}%`,
    },
    mark: {
      backgroundColor: colors.textPrimary,
      height: HEIGHT + MARK_OVERFLOW * 2,
      left: `${Math.round(clampedMark * 100)}%`,
      position: "absolute",
      top: -MARK_OVERFLOW,
      width: MARK_WIDTH,
    },
    root: { position: "relative" },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.full,
      height: HEIGHT,
      overflow: "hidden",
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: 100, min: 0, now: percent }}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.track}>
        <View
          style={styles.fill}
          testID={props.testID && `${props.testID}-fill`}
        />
      </View>
      {props.markAt === undefined ? null : (
        <View
          style={styles.mark}
          testID={props.testID && `${props.testID}-mark`}
        />
      )}
    </View>
  );
}

export default ProgressBar;
