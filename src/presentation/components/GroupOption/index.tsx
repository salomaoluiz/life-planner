import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface GroupOptionProps {
  color: string;
  count: string;
  label: string;
  onPress: () => void;
  selected: boolean;
  testID: string;
}

// Spec 184 (artboard "Web · Nova rotina: escolher"): a group of the left column: h48, radius 12, padding 0 14, gap 10, a 12 px dot
// in the group color, 14/800 and "N templates" 12/700 on the right; the selected one is filled with the soft accent. A plain
// pressable with `aria-pressed` (the kit radio group id is not found on the web).
const OPTION = { dot: 12, gap: 10, height: 48, padding: 14, radius: 12 };

function GroupOption(props: GroupOptionProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.color,
      borderRadius: OPTION.dot / 2,
      height: OPTION.dot,
      width: OPTION.dot,
    },
    root: {
      alignItems: "center",
      backgroundColor: props.selected ? colors.accentSoft : "transparent",
      borderRadius: OPTION.radius,
      flexDirection: "row",
      gap: OPTION.gap,
      height: OPTION.height,
      paddingHorizontal: OPTION.padding,
    },
    spacer: { flex: 1 },
  });

  return (
    <Touchable
      accessibilityLabel={`${props.label}, ${props.count}`}
      accessibilityRole="button"
      focusRadius={OPTION.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={props.selected}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.dot} />
      <View style={styles.spacer}>
        <Text.Body
          numberOfLines={1}
          size={14}
          testID={`${props.testID}-label`}
          value={props.label}
          weight="800"
        />
      </View>
      <Text.Caption
        size={12}
        testID={`${props.testID}-count`}
        tone="secondary"
        value={props.count}
        weight="700"
      />
    </Touchable>
  );
}

export default GroupOption;
