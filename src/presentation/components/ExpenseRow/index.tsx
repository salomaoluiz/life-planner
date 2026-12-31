import { ReactElement, useRef, useState } from "react";
import { PanResponder, StyleSheet, View } from "react-native";

import Badge from "@components/Badge";
import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface ExpenseRowProps {
  /** "−R$ 280,00" */
  amount: string;
  /** Wide: shown after the meta ("2 of 3"); compact rows put the date first in `compactMeta` */
  compactMeta?: string;
  /** "03 dec" (wide only) */
  date: string;
  description: string;
  /** The first row of a list has no line above it */
  first?: boolean;
  /** The row menu button (change task, open in Finances); absent when the row has none */
  menuLabel?: string;
  /** Wraps the menu button, so a menu can anchor to it (the popover of the row actions); absent = the bare button */
  menuWrap?: (button: ReactElement) => ReactElement;
  meta: string;
  onMenu?: () => void;
  /** Absent when the row cannot be unlinked (a personal row of another member) */
  onUnlink?: () => void;
  /** A planned (not paid, not in the total) row: grey amount and a "planned" badge */
  planned?: boolean;
  plannedLabel: string;
  /** `wide` is the web grid row, `compact` the stacked phone row with a swipe */
  size?: "compact" | "wide";
  /** "Routine only" or the task name */
  task: string;
  testID?: string;
  unlinkLabel: string;
}

const DATE_WIDTH = 56;
const TASK_WIDTH = 150;
const AMOUNT_WIDTH = 120;
const ACTION = 40;
const HIT_SLOP = 2;
const SWIPE_DISTANCE = 40;
const REVEALED_WIDTH = 72;

// Spec 187 (artboards "Web · Rotina Gastos", "Celular · Gastos"): the wide row is the grid `56 | 1fr | 150 | 120 | 44` with a gap of
// 12 and padding 12x18: date 12/800, description 14/800 over a 12/600 meta (gap 3), the task chip (26 px, radius 13), the 14/800
// amount on the right and the 40x40 unlink button (44 px to touch). The compact row is padding 11x12 with a gap of 10: description
// 14/800 over a 11/600 meta and the 14/800 amount; swiping it left reveals the unlink action (same id). Wrappers carry
// `nativeID = testID`; the texts stay readable (no label on the wrapper).
function ExpenseRow(props: ExpenseRowProps) {
  const { colors, isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const compact = props.size === "compact";
  const [revealed, setRevealed] = useState(false);
  const onUnlinkRef = useRef(props.onUnlink);
  onUnlinkRef.current = props.onUnlink;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        !!onUnlinkRef.current &&
        Math.abs(gesture.dx) > 10 &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderRelease: (_event, gesture) => {
        if (gesture.dx < -SWIPE_DISTANCE) {
          setRevealed(true);
        } else if (gesture.dx > SWIPE_DISTANCE) {
          setRevealed(false);
        }
      },
    }),
  ).current;
  const amountColor = props.planned
    ? palette.plannedAmount
    : colors.textPrimary;
  const styles = StyleSheet.create({
    action: {
      alignItems: "center",
      backgroundColor: colors.expense,
      justifyContent: "center",
      width: REVEALED_WIDTH,
    },
    actionButton: {
      alignItems: "center",
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      height: ACTION,
      justifyContent: "center",
      width: ACTION,
    },
    actionCell: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
      justifyContent: "flex-end",
      minWidth: 44,
    },
    amount: { width: AMOUNT_WIDTH },
    content: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: compact ? 10 : 12,
      minWidth: 0,
      paddingHorizontal: compact ? 12 : 18,
      paddingVertical: compact ? 11 : 12,
    },
    date: { width: DATE_WIDTH },
    descriptionRow: { alignItems: "center", flexDirection: "row", gap: 8 },
    root: {
      borderTopColor: colors.surfaceRaised,
      borderTopWidth: props.first ? 0 : 1,
      flexDirection: "row",
      overflow: "hidden",
    },
    task: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: colors.surfaceRaised,
      borderRadius: 13,
      height: 26,
      justifyContent: "center",
      paddingHorizontal: 10,
    },
    taskCell: { alignItems: "flex-start", width: TASK_WIDTH },
    texts: { flex: 1, gap: compact ? 2 : 3, minWidth: 0 },
  });
  const testID = props.testID;
  const unlinkId = testID && `${testID}.unlink`;

  function renderPlanned() {
    return props.planned ? (
      <Badge
        label={props.plannedLabel}
        size="tagCompact"
        testID={testID && `${testID}.planned`}
      />
    ) : null;
  }

  function renderUnlinkButton() {
    if (!props.onUnlink) {
      return null;
    }

    return (
      <Touchable
        accessibilityLabel={props.unlinkLabel}
        accessibilityRole="button"
        focusRadius={10}
        hitSlop={{
          bottom: HIT_SLOP,
          left: HIT_SLOP,
          right: HIT_SLOP,
          top: HIT_SLOP,
        }}
        minTouchTarget={false}
        onPress={props.onUnlink}
        style={styles.actionButton}
        testID={unlinkId}
      >
        <Icon color={colors.textSecondary} name="close" size={16} />
      </Touchable>
    );
  }

  function renderMenu() {
    if (!props.onMenu || !props.menuLabel) {
      return null;
    }

    const button = (
      <Touchable
        accessibilityLabel={props.menuLabel}
        accessibilityRole="button"
        focusRadius={10}
        minTouchTarget={false}
        onPress={props.onMenu}
        style={styles.actionButton}
        testID={testID && `${testID}.menu`}
      >
        <Icon color={colors.textSecondary} name="dots-vertical" size={16} />
      </Touchable>
    );

    return props.menuWrap ? props.menuWrap(button) : button;
  }

  if (compact) {
    return (
      <View
        accessibilityActions={
          props.onUnlink
            ? [{ label: props.unlinkLabel, name: "activate" }]
            : undefined
        }
        nativeID={testID}
        onAccessibilityAction={() => props.onUnlink?.()}
        style={styles.root}
        testID={testID}
      >
        <View
          {...pan.panHandlers}
          style={styles.content}
          testID={testID && `${testID}.content`}
        >
          <View style={styles.texts}>
            <Text.Body
              numberOfLines={2}
              size={14}
              value={props.description}
              weight="800"
            />
            <Text.Caption
              color={colors.textSecondary}
              size={11}
              value={props.compactMeta ?? props.meta}
              weight="600"
            />
          </View>
          <Text.Body
            color={amountColor}
            size={14}
            testID={testID && `${testID}.amount`}
            value={props.amount}
            weight="800"
          />
          {renderMenu()}
        </View>
        {revealed && props.onUnlink ? (
          <Touchable
            accessibilityLabel={props.unlinkLabel}
            accessibilityRole="button"
            focusRadius={0}
            minTouchTarget={false}
            onPress={props.onUnlink}
            style={styles.action}
            testID={unlinkId}
          >
            <Icon color={colors.onAccent} name="close" size={20} />
          </Touchable>
        ) : null}
      </View>
    );
  }

  return (
    <View nativeID={testID} style={styles.root} testID={testID}>
      <View style={styles.content} testID={testID && `${testID}.content`}>
        <View style={styles.date}>
          <Text.Caption
            color={colors.textSecondary}
            size={12}
            value={props.date}
            weight="800"
          />
        </View>
        <View style={styles.texts}>
          <View style={styles.descriptionRow}>
            <Text.Body
              numberOfLines={1}
              size={14}
              value={props.description}
              weight="800"
            />
            {renderPlanned()}
          </View>
          <Text.Caption
            color={colors.textSecondary}
            numberOfLines={2}
            size={12}
            value={props.meta}
            weight="600"
          />
        </View>
        <View style={styles.taskCell}>
          <View
            nativeID={testID && `${testID}.task`}
            style={styles.task}
            testID={testID && `${testID}.task`}
          >
            <Text.Caption
              numberOfLines={1}
              size={12}
              value={props.task}
              weight="800"
            />
          </View>
        </View>
        <View style={styles.amount}>
          <Text.Body
            align="right"
            color={amountColor}
            size={14}
            testID={testID && `${testID}.amount`}
            value={props.amount}
            weight="800"
          />
        </View>
        <View style={styles.actionCell}>
          {renderMenu()}
          {renderUnlinkButton()}
        </View>
      </View>
    </View>
  );
}

export default ExpenseRow;
