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
  /** The task name (the caller prefixes "Not done · " on `muted`); two lines, then an ellipsis */
  label: string;
  onPress: () => void;
  /** The 2 px accent ring of the occurrence whose detail is open */
  selected?: boolean;
  /** `done`/`skipped` have no border, `pending` a solid one, `overdue` the danger tint, `muted` ("Not done") a dashed one */
  state: OccurrenceChipState;
  testID?: string;
}

export type OccurrenceChipState =
  | "done"
  | "muted"
  | "overdue"
  | "pending"
  | "skipped";

const ICONS: Record<OccurrenceChipState, string> = {
  done: "check-bold",
  muted: "circle-outline",
  overdue: "exclamation-thick",
  pending: "circle-outline",
  skipped: "minus-thick",
};

const ICON_SIZE = 14;
const LINE_HEIGHT = 16;
const MIN_HEIGHT = 48;
const PADDING_HORIZONTAL = 8;
const PADDING_VERTICAL = 6;
const GAP = 7;
const RING = 2;
const MUTED_BORDER_OPACITY = 0.5;

// Spec 178 FR 7-9: one occurrence in a cell of the week grid: min 48 px, radius 10, 12/800, the state icon centered with
// the text and the name in up to two lines.
function OccurrenceChip(props: OccurrenceChipProps) {
  const { colors, radius } = useKitTheme();
  const danger = parseColor(colors.expense);
  const look = {
    done: { bg: colors.incomeSoft, border: undefined, fg: colors.income },
    muted: {
      bg: colors.surfaceRaised,
      border: danger ? toRgba(danger, MUTED_BORDER_OPACITY) : colors.border,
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
  const iconColor = props.state === "pending" ? colors.textSecondary : look.fg;
  const styles = StyleSheet.create({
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
    root: {
      alignItems: "center",
      backgroundColor: look.bg,
      borderColor: look.border,
      borderRadius: radius.sm,
      borderStyle: props.state === "muted" ? "dashed" : "solid",
      borderWidth: look.border ? 1 : 0,
      flexDirection: "row",
      gap: GAP,
      minHeight: MIN_HEIGHT,
      paddingHorizontal: PADDING_HORIZONTAL,
      paddingVertical: PADDING_VERTICAL,
      width: "100%",
    },
    text: { flex: 1, minWidth: 0 },
  });

  return (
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
      <Icon
        color={iconColor}
        name={ICONS[props.state]}
        size={ICON_SIZE}
        testID={props.testID && `${props.testID}-icon`}
      />
      <View style={styles.text}>
        <Text.Caption
          color={look.fg}
          lineHeight={LINE_HEIGHT}
          numberOfLines={2}
          size={12}
          value={props.label}
          weight="800"
        />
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
}

export default OccurrenceChip;
