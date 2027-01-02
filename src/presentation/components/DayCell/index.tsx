import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

import { DayCellLook, dayCellLooks } from "./looks";

export type { DayCellLook } from "./looks";

export interface DayCellProps {
  accessibilityLabel: string;
  /** Spec 190 (artboard "Histórico da tarefa · detalhe do dia"): a small speech bubble in the corner of a day with comments;
   * `commentsTestID` is its id (the bubble is decorative, the accessible label says it) */
  commentsTestID?: string;
  /** The phone cell: 46 px high, radius 10, a centred column (regular: 72 px, radius 12, number on top, label below) */
  compact?: boolean;
  /** The day of the month */
  day: number;
  hasComments?: boolean;
  look: DayCellLook;
  /** Without it (or with `none`) the cell is not a button */
  onPress?: () => void;
  selected?: boolean;
  /** The short state label under the number (regular size only), empty for `none` and `off` */
  short?: string;
  testID?: string;
  today?: boolean;
}

const REGULAR = { height: 72, icon: 14, radius: 12 };
const COMPACT = { height: 46, icon: 12, radius: 10 };
const PADDING = 6;
const RING_TODAY = { offset: 2, offsetCompact: 1, width: 2 };
const RING_SELECTED = { offset: 2, width: 2.5 };
const DOT = { compact: 7, regular: 10 };

/** Spec 182 (artboards "Histórico da tarefa", web 72 px and phone 46 px cells): one day of the history calendar. Done is
 * the strong green with a check, ahead the light green with a clock, skipped grey with a dash, missed a dashed red line
 * with a cross, overdue amber, planned a grey line, off schedule a plain cell with a grey dot. Today has a dark ring, the
 * selected day an accent one; state is never colour alone (icon and short label). */
function DayCell(props: DayCellProps) {
  const { colors } = useKitTheme();
  const exact = props.compact ? COMPACT : REGULAR;
  const look = dayCellLooks(colors)[props.look];
  const interactive = props.look !== "none" && !!props.onPress;
  const todayRing = props.today
    ? {
        color: colors.textPrimary,
        offset: props.compact ? RING_TODAY.offsetCompact : RING_TODAY.offset,
        width: RING_TODAY.width,
      }
    : null;
  const ring = props.selected
    ? {
        color: colors.accent,
        offset: RING_SELECTED.offset,
        width: RING_SELECTED.width,
      }
    : todayRing;
  const dot = props.compact ? DOT.compact : DOT.regular;
  const styles = StyleSheet.create({
    bottom: { alignItems: "center", flexDirection: "row", gap: 4 },
    cell: {
      alignItems: props.compact ? "center" : "flex-start",
      backgroundColor: look.background,
      borderColor: look.border?.color,
      borderRadius: exact.radius,
      borderStyle: look.border?.style,
      borderWidth: look.border?.width ?? 0,
      gap: props.compact ? 3 : 0,
      height: exact.height,
      justifyContent: props.compact ? "center" : "space-between",
      padding: PADDING,
    },
    comments: { position: "absolute", right: 4, top: 4 },
    dot: {
      backgroundColor: colors.textSecondary,
      borderRadius: dot / 2,
      height: dot,
      width: dot,
    },
    ring: {
      borderColor: ring?.color,
      borderRadius: exact.radius + (ring?.offset ?? 0) + (ring?.width ?? 0),
      borderWidth: ring?.width ?? 0,
      bottom: -((ring?.offset ?? 0) + (ring?.width ?? 0)),
      left: -((ring?.offset ?? 0) + (ring?.width ?? 0)),
      position: "absolute",
      right: -((ring?.offset ?? 0) + (ring?.width ?? 0)),
      top: -((ring?.offset ?? 0) + (ring?.width ?? 0)),
    },
  });
  const icon = look.icon ? (
    <Icon color={look.foreground} name={look.icon} size={exact.icon} />
  ) : null;
  const content = (
    <>
      <Text.Caption
        color={look.foreground}
        size={13}
        value={String(props.day)}
        weight="800"
      />
      {props.compact ? (
        <>
          {props.look === "off" ? <View style={styles.dot} /> : null}
          {icon}
        </>
      ) : (
        <View style={styles.bottom}>
          {props.look === "off" ? <View style={styles.dot} /> : icon}
          {props.short ? (
            <Text.Caption
              color={look.foreground}
              size={11}
              value={props.short}
              weight="800"
            />
          ) : null}
        </View>
      )}
      {props.hasComments ? (
        <View
          pointerEvents="none"
          style={styles.comments}
          testID={props.commentsTestID}
        >
          <Icon color={look.foreground} name="comment-outline" size={11} />
        </View>
      ) : null}
      {ring ? <View pointerEvents="none" style={styles.ring} /> : null}
    </>
  );

  if (!interactive) {
    return (
      <View
        accessibilityLabel={props.accessibilityLabel}
        accessible
        nativeID={props.testID}
        style={styles.cell}
        testID={props.testID}
      >
        {content}
      </View>
    );
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      focusRadius={exact.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={props.selected}
      style={styles.cell}
      testID={props.testID}
    >
      {content}
    </Touchable>
  );
}

export default DayCell;
