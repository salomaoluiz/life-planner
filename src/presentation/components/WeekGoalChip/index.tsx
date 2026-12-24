import { StyleSheet, View } from "react-native";

import { parseColor } from "@components/IconTile/contrast";
import ProgressBar from "@components/ProgressBar";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

export interface WeekGoalChipProps {
  /** "1/3" */
  count: string;
  /** The task name */
  label: string;
  onPress?: () => void;
  /** 0..1 */
  progress: number;
  testID?: string;
  /** Spec 179: `missed` is the dashed band chip of an ended week with a shortfall (no bar, the label has the counts) */
  tone?: "default" | "missed";
}

const BAR_WIDTH = 44;
const BORDER_OPACITY = 0.3;
const MISSED_BORDER_WIDTH = 1.5;
// The dashed border is the secondary text color at half strength (the artboard grey on the page grey).
const MISSED_BORDER_OPACITY = 0.5;
const GAP = 8;
const HEIGHT = 28;
const PADDING_HORIZONTAL = 10;
const RADIUS = 14;

// Spec 178 FR 11: a "X times per week" goal in the band above a row: 28 px pill, 12/800 in the accent text color, a
// 44 x 6 bar and the `done/target` count.
function WeekGoalChip(props: WeekGoalChipProps) {
  const { colors, sizes } = useKitTheme();
  const accent = parseColor(colors.accent);
  const secondary = parseColor(colors.textSecondary);
  const missed = props.tone === "missed";
  function borderColorOf(): string {
    const base = missed ? secondary : accent;
    const opacity = missed ? MISSED_BORDER_OPACITY : BORDER_OPACITY;

    return base ? toRgba(base, opacity) : colors.border;
  }
  const styles = StyleSheet.create({
    bar: { width: BAR_WIDTH },
    root: {
      alignItems: "center",
      backgroundColor: missed ? colors.background : colors.accentSoft,
      borderColor: borderColorOf(),
      borderRadius: RADIUS,
      borderStyle: missed ? "dashed" : "solid",
      borderWidth: missed ? MISSED_BORDER_WIDTH : 1,
      flexDirection: "row",
      gap: GAP,
      height: HEIGHT,
      paddingHorizontal: PADDING_HORIZONTAL,
    },
  });
  const content = (
    <>
      <Text.Caption
        color={missed ? colors.textSecondary : colors.accentText}
        numberOfLines={1}
        size={12}
        value={props.label}
        weight="800"
      />
      {missed ? null : (
        <>
          <View style={styles.bar}>
            <ProgressBar
              accessibilityLabel={props.count}
              progress={props.progress}
              thin
            />
          </View>
          <Text.Caption
            color={colors.accentText}
            size={12}
            tabular
            value={props.count}
            weight="800"
          />
        </>
      )}
    </>
  );

  if (!props.onPress) {
    return (
      <View style={styles.root} testID={props.testID}>
        {content}
      </View>
    );
  }

  return (
    <Touchable
      accessibilityLabel={`${props.label}, ${props.count}`}
      accessibilityRole="button"
      focusRadius={RADIUS}
      hitSlop={getHitSlop({ height: HEIGHT }, sizes.touchTarget)}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      {content}
    </Touchable>
  );
}

export default WeekGoalChip;
