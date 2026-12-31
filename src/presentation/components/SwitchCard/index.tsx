import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface SwitchCardProps {
  body?: string;
  /** The fields that belong to the switch, below the title row (the "last time done" date) */
  children?: ReactNode;
  /** Phone: radius 14, padding 14, 14/800 title and a 12/600 caption */
  compact?: boolean;
  disabled?: boolean;
  /** Said under the title while the switch is disabled ("Only for repeats every N days...") */
  disabledReason?: string;
  onToggle: (value: boolean) => void;
  testID?: string;
  title: string;
  value: boolean;
}

const TRACK = { height: 30, radius: 15, width: 52 };
const KNOB = { offOffset: 3, onOffset: 25, size: 24, top: 3 };
const HIT_SLOP = { bottom: 7, left: 0, right: 0, top: 7 };

// Spec 185 (artboards "Web · Tarefa", "Celular · Tarefa"): a bordered card with a title, a body and the 52x30 switch of the
// design (the Paper switch of the kit is not that size). Role `switch`, the title is its label.
function SwitchCard(props: SwitchCardProps) {
  const { colors } = useKitTheme();
  const compact = !!props.compact;
  const styles = StyleSheet.create({
    card: {
      borderColor: colors.border,
      borderRadius: compact ? 14 : 16,
      borderWidth: 1,
      gap: compact ? 12 : 14,
      padding: compact ? 14 : 18,
    },
    knob: {
      backgroundColor: colors.surface,
      borderRadius: KNOB.size / 2,
      height: KNOB.size,
      left: props.value ? KNOB.onOffset : KNOB.offOffset,
      position: "absolute",
      top: KNOB.top,
      width: KNOB.size,
    },
    row: {
      alignItems: compact ? "center" : "flex-start",
      flexDirection: "row",
      gap: compact ? 12 : 14,
    },
    text: { flex: 1, gap: compact ? 2 : 4, minWidth: 0 },
    track: {
      backgroundColor: props.value ? colors.accent : colors.border,
      borderRadius: TRACK.radius,
      flexShrink: 0,
      height: TRACK.height,
      width: TRACK.width,
    },
  });
  const caption =
    props.disabled && props.disabledReason ? props.disabledReason : props.body;

  return (
    <View style={styles.card} testID={props.testID && `${props.testID}-card`}>
      <View style={styles.row}>
        <View style={styles.text}>
          <Text.Body
            size={compact ? 14 : 15}
            value={props.title}
            weight="800"
          />
          {caption ? (
            <Text.Caption
              color={colors.textSecondary}
              lineHeight={compact ? undefined : Math.round(13 * 1.45)}
              size={compact ? 12 : 13}
              testID={props.testID && `${props.testID}-body`}
              value={caption}
              weight="600"
            />
          ) : null}
        </View>
        <Touchable
          accessibilityLabel={props.title}
          accessibilityRole="switch"
          checked={props.value}
          disabled={props.disabled}
          focusRadius={TRACK.radius}
          hitSlop={HIT_SLOP}
          minTouchTarget={false}
          onPress={() => props.onToggle(!props.value)}
          style={styles.track}
          testID={props.testID}
        >
          <View
            style={styles.knob}
            testID={props.testID && `${props.testID}-knob`}
          />
        </Touchable>
      </View>
      {props.children}
    </View>
  );
}

export default SwitchCard;
