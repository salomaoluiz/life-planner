import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface MonthCalendarProps {
  /** The phone calendar: gap 5, arrows 16, title 16/800, weekdays 11/800 (regular: gap 8, 18, 18/800, 12/800) */
  compact?: boolean;
  /** `YYYY-MM` */
  month: string;
  nextDisabled?: boolean;
  nextLabel: string;
  /** Overrides the id of the next arrow (default `<testID>-next`): a screen whose ids are fixed by its spec */
  nextTestID?: string;
  onNext: () => void;
  onPrev: () => void;
  prevDisabled?: boolean;
  prevLabel: string;
  /** Overrides the id of the previous arrow (default `<testID>-prev`) */
  prevTestID?: string;
  /** One slot per day of the month; `date` is `YYYY-MM-DD` */
  renderDay: (date: string) => React.ReactNode;
  testID?: string;
  /** The month title as the screen formats it ("December 2026") */
  title: string;
  /** Overrides the id of the month title (default `<testID>-title`) */
  titleTestID?: string;
  /** Seven short names, Monday first */
  weekdayLabels: string[];
}

const ARROW = 44;
const ARROW_RADIUS = 12;
const DISABLED_OPACITY = 0.4;
const REGULAR = { arrow: 18, gap: 8, title: 18, weekday: 12 };
const COMPACT = { arrow: 16, gap: 5, title: 16, weekday: 11 };

// The day slots of a month, Monday first: leading blanks, then one date per day, padded to full weeks.
export function monthSlots(month: string): (null | string)[] {
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const blanks = (first + 6) % 7;
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const slots: (null | string)[] = Array.from({ length: blanks }, () => null);

  for (let day = 1; day <= days; day += 1) {
    slots.push(`${month}-${String(day).padStart(2, "0")}`);
  }

  while (slots.length % 7 !== 0) {
    slots.push(null);
  }

  return slots;
}

/** Spec 182 (artboards "Histórico da tarefa"): a month grid, Monday first, with previous and next arrows (44 px, radius 12,
 * 40% when disabled), the month title and one slot per day drawn by `renderDay`. */
function MonthCalendar(props: MonthCalendarProps) {
  const { colors } = useKitTheme();
  const exact = props.compact ? COMPACT : REGULAR;
  const slots = monthSlots(props.month);
  const weeks = Array.from({ length: slots.length / 7 }, (_, index) =>
    slots.slice(index * 7, index * 7 + 7),
  );
  const styles = StyleSheet.create({
    arrow: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: ARROW_RADIUS,
      borderWidth: 1,
      height: ARROW,
      justifyContent: "center",
      width: ARROW,
    },
    arrowOff: { opacity: DISABLED_OPACITY },
    grid: { gap: exact.gap },
    nav: { alignItems: "center", flexDirection: "row", gap: 10 },
    row: { flexDirection: "row", gap: exact.gap },
    slot: { flex: 1, minWidth: 0 },
    title: { flex: 1 },
  });
  const { testID } = props;

  function arrow(
    name: string,
    label: string,
    disabled: boolean | undefined,
    onPress: () => void,
    testID: string | undefined,
  ) {
    return (
      <Touchable
        accessibilityLabel={label}
        accessibilityRole="button"
        dimWhenDisabled={false}
        disabled={disabled}
        focusRadius={ARROW_RADIUS}
        onPress={onPress}
        style={[styles.arrow, disabled ? styles.arrowOff : undefined]}
        testID={testID}
      >
        <Icon color={colors.textPrimary} name={name} size={exact.arrow} />
      </Touchable>
    );
  }

  return (
    <View style={styles.grid} testID={testID}>
      <View style={styles.nav}>
        {arrow(
          "chevron-left",
          props.prevLabel,
          props.prevDisabled,
          props.onPrev,
          props.prevTestID ?? (testID && `${testID}-prev`),
        )}
        <View style={styles.title}>
          <Text.Heading
            accessibilityRole="header"
            align="center"
            size={exact.title}
            testID={props.titleTestID ?? (testID && `${testID}-title`)}
            value={props.title}
            weight="800"
          />
        </View>
        {arrow(
          "chevron-right",
          props.nextLabel,
          props.nextDisabled,
          props.onNext,
          props.nextTestID ?? (testID && `${testID}-next`),
        )}
      </View>
      <View style={styles.row}>
        {props.weekdayLabels.map((label, index) => (
          <View key={`${index}-${label}`} style={styles.slot}>
            <Text.Caption
              align="center"
              color={colors.textSecondary}
              size={exact.weekday}
              value={label}
              weight="800"
            />
          </View>
        ))}
      </View>
      {weeks.map((week, row) => (
        <View key={`${props.month}-${row}`} style={styles.row}>
          {week.map((date, column) => (
            <View key={date ?? `blank-${column}`} style={styles.slot}>
              {date ? props.renderDay(date) : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export default MonthCalendar;
