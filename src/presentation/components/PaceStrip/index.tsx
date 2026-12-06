import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PaceBarItem {
  accessibilityLabel: string;
  /** The day number under the bar */
  dayLabel: string;
  /** 0..100 of the strip height */
  heightPct: number;
  /** A day that did not come yet: an empty stub that is not a button */
  isFuture: boolean;
  /** Outlined, so today is never told by color alone */
  isToday: boolean;
  key: string;
  selected?: boolean;
  testID?: string;
  tone: "accent" | "error" | "warning";
}

export interface PaceStripProps {
  bars: PaceBarItem[];
  /** Phone: smaller, not tappable, no day numbers */
  compact?: boolean;
  /** Draws the dashed line of the allowance at half of the strip (spec 147) */
  line?: boolean;
  onSelect?: (key: string) => void;
}

const HEIGHT = 120;
const HEIGHT_COMPACT = 56;
const STROKE = 2;

// One bar per day, a dashed line for today's allowance. The meaning is also in each bar's label, never only color.
function PaceStrip(props: PaceStripProps) {
  const { colors, radius, spacing } = useKitTheme();
  const area = props.compact ? HEIGHT_COMPACT : HEIGHT;
  const interactive = !props.compact && !!props.onSelect;
  const tones = {
    accent: colors.accent,
    error: colors.expense,
    warning: colors.warning,
  };
  const styles = StyleSheet.create({
    bar: {
      borderTopLeftRadius: radius.sm,
      borderTopRightRadius: radius.sm,
    },
    cell: {
      height: area,
      justifyContent: "flex-end",
      paddingHorizontal: 2,
    },
    label: { flex: 1 },
    labels: { flexDirection: "row", gap: 4 },
    line: {
      borderColor: colors.accent,
      borderStyle: "dashed",
      borderTopWidth: STROKE,
      bottom: area / 2,
      left: 0,
      position: "absolute",
      right: 0,
    },
    root: { gap: spacing.xs },
    strip: { flexDirection: "row", gap: 4 },
    wrap: { borderBottomColor: colors.border, borderBottomWidth: 1 },
  });

  function renderBar(bar: PaceBarItem) {
    const cell = (
      <View
        style={[
          styles.cell,
          bar.selected ? { backgroundColor: colors.accentSoft } : null,
        ]}
      >
        <View
          style={[
            styles.bar,
            {
              backgroundColor: bar.isFuture
                ? colors.surfaceRaised
                : tones[bar.tone],
              height: (area * bar.heightPct) / 100,
            },
            bar.isToday
              ? { borderColor: colors.textPrimary, borderWidth: STROKE }
              : null,
          ]}
        />
      </View>
    );

    if (!interactive || bar.isFuture) {
      return (
        <View
          accessibilityLabel={bar.accessibilityLabel}
          key={bar.key}
          style={{ flex: 1 }}
          testID={bar.testID}
        >
          {cell}
        </View>
      );
    }

    return (
      <View key={bar.key} style={{ flex: 1 }}>
        <Touchable
          accessibilityLabel={bar.accessibilityLabel}
          accessibilityRole="button"
          onPress={() => props.onSelect?.(bar.key)}
          selected={!!bar.selected}
          testID={bar.testID}
        >
          {cell}
        </Touchable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.wrap}>
        <View style={styles.strip}>{props.bars.map(renderBar)}</View>
        {props.line ? <View pointerEvents="none" style={styles.line} /> : null}
      </View>
      {props.compact ? null : (
        <View style={styles.labels}>
          {props.bars.map((bar) => (
            <View key={bar.key} style={styles.label}>
              <Text.Caption
                tone={bar.isToday ? undefined : "secondary"}
                value={bar.dayLabel}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default PaceStrip;
