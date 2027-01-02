import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import { parseColor } from "@components/IconTile/contrast";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

export interface OccurrenceChipProps {
  /** Task, state, person and date (the grid is read by screen readers cell by cell) */
  accessibilityLabel: string;
  /** Spec 190 (artboard "Semana · chip com selo"): the comment counter in the top-right corner, a sibling of the chip so the
   * two presses never nest; the chip keeps its 48 px minimum and leaves room for it */
  badge?: React.ReactNode;
  /** Spec 185: the room color of the 6 px dot before the name (the room name is in the accessibility label); none = no dot */
  dotColor?: string;
  /** The task name; two lines, then an ellipsis */
  label: string;
  onPress: () => void;
  /** Spec 191: a past goal day below the goal, the amber look (its "3/8" is the `subLabel`) */
  partial?: boolean;
  /** The 2 px accent ring of the occurrence whose detail is open */
  selected?: boolean;
  /** `done`/`skipped` have no border, `pending` a solid one, `overdue` the danger tint, `missed` (spec 179) a dashed one */
  state: OccurrenceChipState;
  /** A second line under the name (11/700, secondary): the "Missed" word of the `missed` chip */
  subLabel?: string;
  testID?: string;
}

export type OccurrenceChipState =
  | "done"
  | "missed"
  | "overdue"
  | "pending"
  | "skipped";

const ICONS: Record<OccurrenceChipState, string> = {
  done: "check-bold",
  missed: "close-thick",
  overdue: "exclamation-thick",
  pending: "circle-outline",
  skipped: "minus-thick",
};

const ICON_SIZE = 14;
// Spec 179: the cross of a missed chip is 13 px inside a 14 px slot.
const MISSED_ICON_SIZE = 13;
const ICON_SLOT = 14;
const SUB_LINE_HEIGHT = 14;
const LINE_HEIGHT = 16;
const MIN_HEIGHT = 48;
const PADDING_HORIZONTAL = 8;
const PADDING_VERTICAL = 6;
const GAP = 7;
const ROOM_DOT = 6;
const ROOM_DOT_GAP = 6;
const RING = 2;
const BADGE_CORNER = 6;
const BADGE_ROOM = 26;
const MISSED_BORDER_WIDTH = 1.5;
// The dashed border is the secondary text color at half strength (the artboard grey on the page grey).
const MISSED_BORDER_OPACITY = 0.5;

// Spec 178 FR 7-9: one occurrence in a cell of the week grid: min 48 px, radius 10, 12/800, the state icon centered with
// the text and the name in up to two lines.
function OccurrenceChip(props: OccurrenceChipProps) {
  const { colors, radius } = useKitTheme();
  const secondary = parseColor(colors.textSecondary);
  const look = {
    done: { bg: colors.incomeSoft, border: undefined, fg: colors.income },
    missed: {
      bg: colors.background,
      border: secondary
        ? toRgba(secondary, MISSED_BORDER_OPACITY)
        : colors.border,
      fg: colors.textSecondary,
    },
    overdue: { bg: colors.expenseSoft, border: undefined, fg: colors.expense },
    pending: {
      bg: colors.surface,
      border: colors.border,
      fg: colors.textPrimary,
    },
    skipped: {
      bg: colors.surfaceRaised,
      border: undefined,
      fg: colors.textSecondary,
    },
  }[props.state];
  function borderWidthOf(): number {
    if (!shown.border) {
      return 0;
    }

    return props.state === "missed" ? MISSED_BORDER_WIDTH : 1;
  }
  const partial = props.partial === true && props.state !== "done";
  const shown = partial
    ? { bg: colors.warningSoft, border: undefined, fg: colors.warning }
    : look;
  const iconColor = props.state === "pending" ? colors.textSecondary : shown.fg;
  const styles = StyleSheet.create({
    badge: { position: "absolute", right: BADGE_CORNER, top: BADGE_CORNER },
    ring: {
      borderColor: colors.accent,
      borderRadius: radius.sm + RING,
      borderWidth: RING,
      bottom: -RING,
      left: -RING,
      position: "absolute",
      right: -RING,
      top: -RING,
    },
    roomDot: {
      backgroundColor: props.dotColor,
      borderRadius: ROOM_DOT / 2,
      height: ROOM_DOT,
      marginTop: (LINE_HEIGHT - ROOM_DOT) / 2,
      width: ROOM_DOT,
    },
    root: {
      alignItems: "center",
      backgroundColor: shown.bg,
      borderColor: shown.border,
      borderRadius: radius.sm,
      borderStyle: props.state === "missed" ? "dashed" : "solid",
      borderWidth: borderWidthOf(),
      flexDirection: "row",
      gap: GAP,
      minHeight: MIN_HEIGHT,
      paddingHorizontal: PADDING_HORIZONTAL,
      paddingRight: props.badge ? BADGE_ROOM : PADDING_HORIZONTAL,
      paddingVertical: PADDING_VERTICAL,
      width: "100%",
    },
    slot: { alignItems: "center", width: ICON_SLOT },
    text: { flex: 1, minWidth: 0 },
    title: { flex: 1, flexDirection: "row", gap: ROOM_DOT_GAP, minWidth: 0 },
    titleText: { flex: 1, minWidth: 0 },
    wrap: { width: "100%" },
  });

  const name = (
    <Text.Caption
      color={shown.fg}
      lineHeight={LINE_HEIGHT}
      numberOfLines={2}
      size={12}
      value={props.label}
      weight="800"
    />
  );

  const chip = (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      focusRadius={radius.sm}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={props.selected}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.slot}>
        <Icon
          color={iconColor}
          name={ICONS[props.state]}
          size={props.state === "missed" ? MISSED_ICON_SIZE : ICON_SIZE}
          testID={props.testID && `${props.testID}-icon`}
        />
      </View>
      <View style={styles.text}>
        {props.dotColor ? (
          <View style={styles.title}>
            <View
              style={styles.roomDot}
              testID={props.testID && `${props.testID}-room`}
            />
            <View style={styles.titleText}>{name}</View>
          </View>
        ) : (
          name
        )}
        {props.subLabel ? (
          <Text.Caption
            color={colors.textSecondary}
            lineHeight={SUB_LINE_HEIGHT}
            size={11}
            value={props.subLabel}
            weight="700"
          />
        ) : null}
      </View>
      {props.selected ? (
        <View
          pointerEvents="none"
          style={styles.ring}
          testID={props.testID && `${props.testID}-ring`}
        />
      ) : null}
    </Touchable>
  );

  if (!props.badge) {
    return chip;
  }

  return (
    <View style={styles.wrap}>
      {chip}
      <View style={styles.badge}>{props.badge}</View>
    </View>
  );
}

export default OccurrenceChip;
