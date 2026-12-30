import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DayPill {
  /** What a screen reader says: "Wed 23, today, 2 pending" */
  accessibilityLabel: string;
  date: string;
  /** The state of the day: all done, has overdue, pending, nothing (the selected pill draws it white) */
  dot: DayPillDot;
  number: string;
  selected: boolean;
  testID: string;
  weekday: string;
}

export type DayPillDot = "danger" | "neutral" | "none" | "success";

export interface DayPillStripProps {
  days: DayPill[];
  /** The tablist name, "Day" */
  label: string;
  onSelect: (date: string) => void;
  testID?: string;
}

const DOT = 6;
const GAP = 4;
const HEIGHT = 56;
const PILL_GAP = 2;
const RADIUS = 12;

// Spec 178 FR 19: the 7 day pills of the phone week (weekday, day number, a state dot). The wrapper carries the id; the
// tablist inside carries the name.
function DayPillStrip(props: DayPillStripProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    cell: { flex: 1, minWidth: 0 },
    dot: { borderRadius: DOT / 2, height: DOT, width: DOT },
    pill: {
      alignItems: "center",
      borderRadius: RADIUS,
      gap: PILL_GAP,
      height: HEIGHT,
      justifyContent: "center",
    },
    row: { flexDirection: "row", gap: GAP },
  });
  function dotColorOf(day: DayPill): string {
    if (!day.selected) {
      return dotColors[day.dot];
    }

    return day.dot === "none" ? "transparent" : colors.onAccent;
  }
  const dotColors: Record<DayPillDot, string> = {
    danger: colors.expense,
    neutral: colors.border,
    none: "transparent",
    success: colors.income,
  };

  return (
    <View testID={props.testID}>
      <View
        accessibilityLabel={props.label}
        accessibilityRole="tablist"
        style={styles.row}
      >
        {props.days.map((day) => {
          const foreground = day.selected
            ? colors.onAccent
            : colors.textPrimary;

          return (
            <View key={day.date} style={styles.cell}>
              <Touchable
                accessibilityLabel={day.accessibilityLabel}
                accessibilityRole="tab"
                focusRadius={RADIUS}
                minTouchTarget={false}
                onPress={() => props.onSelect(day.date)}
                selected={day.selected}
                style={[
                  styles.pill,
                  {
                    backgroundColor: day.selected
                      ? colors.accent
                      : colors.background,
                  },
                ]}
                testID={day.testID}
              >
                <Text.Caption
                  color={foreground}
                  size={11}
                  value={day.weekday}
                  weight="800"
                />
                <Text.BodyStrong
                  color={foreground}
                  size={15}
                  value={day.number}
                  weight="800"
                />
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: dotColorOf(day),
                    },
                  ]}
                  testID={`${day.testID}-dot`}
                />
              </Touchable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default DayPillStrip;
