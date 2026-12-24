import { StyleSheet, View } from "react-native";

import { parseColor } from "@components/IconTile/contrast";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

export interface ProgressBarProps {
  accessibilityLabel: string;
  /** 0..1, clamped: a thin mark on the track (spec 132: the job share of a quota) */
  markAt?: number;
  /** 0..1, clamped */
  progress: number;
  /** Spec 181: `home` is the 10 px bar of the Home card (radius 5); default 8 px */
  size?: "default" | "home";
  testID?: string;
  /** Spec 178: 6 px high (the "This week" goals of the week grid, the band chip and the phone card), the track an accent tint */
  thin?: boolean;
  /** `income`: a goal met or on its way, the green of Today's progress (spec 174); `warning`: near or over a limit (spec 170); the meaning is always also in a text next to the bar */
  tone?: "accent" | "expense" | "income" | "warning";
}

const HEIGHT = 8;
const HEIGHT_THIN = 6;
const HEIGHT_HOME = 10;
const TRACK_TINT = 0.2;
const MARK_WIDTH = 2;
const MARK_OVERFLOW = 4;

function heightOf(props: ProgressBarProps): number {
  if (props.thin) {
    return HEIGHT_THIN;
  }

  return props.size === "home" ? HEIGHT_HOME : HEIGHT;
}

function ProgressBar(props: ProgressBarProps) {
  const { colors, radius } = useKitTheme();
  const height = heightOf(props);
  const accent = parseColor(colors.accent);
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
      height,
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
      backgroundColor:
        props.thin && accent
          ? toRgba(accent, TRACK_TINT)
          : colors.surfaceRaised,
      borderRadius: radius.full,
      height,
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
