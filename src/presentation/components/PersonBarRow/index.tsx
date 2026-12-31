import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PersonBarRowProps {
  /** The phone row: avatar 26, name 60, count 20, 13/700 (web: 28, 64, 28, 14/700) */
  compact?: boolean;
  count: number;
  /** The first letter drawn in the avatar */
  initial: string;
  name: string;
  /** 0..1: the bar relative to the largest count */
  ratio: number;
  testID?: string;
  /** The colour of the avatar and of the bar */
  tone: "accent" | "income" | "warning";
}

const WEB = { avatar: 28, count: 28, initial: 12, name: 64, text: 14 };
const PHONE = { avatar: 26, count: 20, initial: 11, name: 60, text: 13 };
const BAR_HEIGHT = 10;

/** Spec 182 (artboards "Quem fez"): a person, a bar (10 px, radius 5, on a muted track) and the count. */
function PersonBarRow(props: PersonBarRowProps) {
  const { colors } = useKitTheme();
  const exact = props.compact ? PHONE : WEB;
  const tint = {
    accent: colors.accent,
    income: colors.income,
    warning: colors.warning,
  }[props.tone];
  const percent =
    `${Math.round(Math.max(0, Math.min(1, props.ratio)) * 100)}%` as const;
  const styles = StyleSheet.create({
    avatar: {
      alignItems: "center",
      backgroundColor: tint,
      borderRadius: exact.avatar / 2,
      height: exact.avatar,
      justifyContent: "center",
      width: exact.avatar,
    },
    bar: { backgroundColor: tint, height: "100%", width: percent },
    count: { width: exact.count },
    name: { width: exact.name },
    root: { alignItems: "center", flexDirection: "row", gap: 10 },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: BAR_HEIGHT / 2,
      flex: 1,
      height: BAR_HEIGHT,
      overflow: "hidden",
    },
  });

  return (
    <View
      accessibilityLabel={`${props.name}: ${props.count}`}
      accessible
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.avatar}>
        <Text.Caption
          color={colors.onAccent}
          size={exact.initial}
          value={props.initial}
          weight="800"
        />
      </View>
      <View style={styles.name}>
        <Text.Body
          numberOfLines={1}
          size={exact.text}
          value={props.name}
          weight="700"
        />
      </View>
      <View style={styles.track}>
        <View style={styles.bar} />
      </View>
      <View style={styles.count}>
        <Text.Body
          align="right"
          size={exact.text}
          value={String(props.count)}
          weight="800"
        />
      </View>
    </View>
  );
}

export default PersonBarRow;
