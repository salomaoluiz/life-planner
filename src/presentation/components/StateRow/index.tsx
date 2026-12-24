import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface StateRowProps {
  /** Spoken for the whole row ("<task>, <state>, <line>. Open task history") */
  accessibilityLabel: string;
  /** The phone row: a 26 px state box, padding 4x10, no state word and no chevron */
  compact?: boolean;
  /** The second line, 12/600 secondary */
  line: string;
  onPress: () => void;
  /** `DONE` solid green and a check; `BY_OTHER` the light green and a check (done by someone else on this turn);
   * `SKIPPED` grey and a dash; `MISSED` the soft red with a dashed line and a cross: the state is never only a colour */
  state: "BY_OTHER" | "DONE" | "MISSED" | "SKIPPED";
  /** The state word at the end, 12/800 in the state colour (web only) */
  stateLabel?: string;
  testID?: string;
  title: string;
}

const RADIUS = 12;
const BOX_RADIUS = 8;
const MIN_HEIGHT = 52;

/** Spec 183 (artboards "Resumo", occurrences of a person): a counted occurrence, the state box (28, 26 on the phone,
 * radius 8) with its glyph, the task over its line, the state word and a chevron on the web. */
function StateRow(props: StateRowProps) {
  const { colors } = useKitTheme();
  const look = {
    BY_OTHER: {
      background: colors.incomeSoft,
      border: undefined,
      foreground: colors.income,
      glyph: "check",
    },
    DONE: {
      background: colors.income,
      border: undefined,
      foreground: colors.onAccent,
      glyph: "check",
    },
    MISSED: {
      background: colors.expenseSoft,
      border: colors.expense,
      foreground: colors.expense,
      glyph: "close",
    },
    SKIPPED: {
      background: colors.surfaceRaised,
      border: undefined,
      foreground: colors.textSecondary,
      glyph: "minus",
    },
  }[props.state];
  const wordColor = props.state === "DONE" ? colors.income : look.foreground;
  const box = props.compact ? 26 : 28;
  const styles = StyleSheet.create({
    box: {
      alignItems: "center",
      backgroundColor: look.background,
      borderRadius: BOX_RADIUS,
      height: box,
      justifyContent: "center",
      width: box,
      ...(look.border
        ? {
            borderColor: look.border,
            borderStyle: "dashed" as const,
            borderWidth: 1.5,
          }
        : {}),
    },
    root: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: RADIUS,
      flexDirection: "row",
      gap: props.compact ? 10 : 12,
      minHeight: MIN_HEIGHT,
      paddingHorizontal: props.compact ? 10 : 12,
      paddingVertical: props.compact ? 4 : 6,
    },
    text: { flex: 1, minWidth: 0 },
  });

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      focusRadius={RADIUS}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.box}>
        <Icon color={look.foreground} name={look.glyph} size={16} />
      </View>
      <View style={styles.text}>
        <Text.BodyStrong
          numberOfLines={1}
          size={14}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
        <Text.Caption
          color={colors.textSecondary}
          numberOfLines={2}
          size={12}
          testID={props.testID && `${props.testID}-line`}
          value={props.line}
          weight="600"
        />
      </View>
      {props.stateLabel && !props.compact ? (
        <Text.Caption
          color={wordColor}
          size={12}
          testID={props.testID && `${props.testID}-state`}
          value={props.stateLabel}
          weight="800"
        />
      ) : null}
      {props.compact ? null : (
        <Icon color={colors.textSecondary} name="chevron-right" size={16} />
      )}
    </Touchable>
  );
}

export default StateRow;
