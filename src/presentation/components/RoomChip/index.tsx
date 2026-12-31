import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RoomChipProps {
  /** The room color of the leading dot; `null` draws the neutral "no room" dot */
  color?: null | string;
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** `filter` (36 px, radius 18, padding 14, dot 10: the filter row of the Maintenance screen), `form` (38 px, radius 19, padding
   * 12, dot 10, the selected one has a 2 px border: the room field of the task form), `compact` (34 px, radius 17, padding 12,
   * dot 9, gap 6: the phone filter row) */
  size?: "compact" | "filter" | "form";
  testID?: string;
}

const SIZES = {
  compact: { dot: 9, gap: 6, height: 34, padding: 12, radius: 17 },
  filter: { dot: 10, gap: 8, height: 36, padding: 14, radius: 18 },
  form: { dot: 10, gap: 8, height: 38, padding: 12, radius: 19 },
};

// Spec 185 (artboards "Web · Manutenção", "Web · Tarefa", "Celular · Manutenção"): a chip with the dot of the room color.
// The state is spoken through the selected state (never the color alone) and the label is the room name.
function RoomChip(props: RoomChipProps) {
  const { colors, sizes } = useKitTheme();
  const size = SIZES[props.size ?? "filter"];
  const selected = !!props.selected;
  const form = props.size === "form";
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.color ?? colors.textSecondary,
      borderRadius: size.dot / 2,
      height: size.dot,
      width: size.dot,
    },
    root: {
      alignItems: "center",
      backgroundColor: selected ? colors.accentSoft : colors.surface,
      borderColor: selected ? colors.accent : colors.border,
      borderRadius: size.radius,
      borderWidth: selected && form ? 2 : 1,
      flexDirection: "row",
      gap: size.gap,
      height: size.height,
      paddingHorizontal: size.padding,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      focusRadius={size.radius}
      hitSlop={getHitSlop({ height: size.height }, sizes.touchTarget)}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={selected}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.dot} testID={props.testID && `${props.testID}-dot`} />
      <Text.BodyStrong
        color={selected && !form ? colors.accentText : colors.textPrimary}
        numberOfLines={1}
        size={13}
        value={props.label}
        weight="800"
      />
    </Touchable>
  );
}

export default RoomChip;
