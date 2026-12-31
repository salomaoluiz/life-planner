import { StyleSheet } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface RoutineChipProps {
  /** "Routine: Pet care" (the whole accessible label) */
  label: string;
  onPress: () => void;
  testID?: string;
}

const HEIGHT = 24;
const ICON = 12;
const HIT_SLOP = 10;

// Spec 187 (artboard "Web · Finanças"): the routine a finance row is linked to, after the category and trip chips: 24 px high,
// radius 12, padding 0x9, the orange fill, a 12/800 text in the deep orange and a 12 px "history" icon, 5 px apart. Pressable:
// it opens the routine (44 px to touch through the hit slop).
function RoutineChip(props: RoutineChipProps) {
  const { isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: palette.chipBackground,
      borderRadius: 12,
      flexDirection: "row",
      gap: 5,
      height: HEIGHT,
      paddingHorizontal: 9,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.label}
      accessibilityRole="link"
      focusRadius={12}
      hitSlop={{
        bottom: HIT_SLOP,
        left: HIT_SLOP,
        right: HIT_SLOP,
        top: HIT_SLOP,
      }}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <Icon color={palette.chipIcon} name="history" size={ICON} />
      <Text.Caption
        color={palette.chipText}
        numberOfLines={1}
        size={12}
        value={props.label}
        weight="800"
      />
    </Touchable>
  );
}

export default RoutineChip;
