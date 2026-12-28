import { StyleSheet } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ExpenseMonthButtonProps {
  /** "December" (the month the list shows) */
  label: string;
  onPress: () => void;
  testID?: string;
}

const HEIGHT = 40;

// Spec 187 (artboard "Web · Rotina Gastos", list card header): the month button, 40 px high, padding 0x12, radius 10, a 1 px line,
// a 13/700 label and a small chevron ("December ▾"). It anchors the month menu.
function ExpenseMonthButton(props: ExpenseMonthButtonProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      flexDirection: "row",
      gap: 4,
      height: HEIGHT,
      paddingHorizontal: 12,
    },
  });

  return (
    <Touchable
      accessibilityRole="button"
      focusRadius={10}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Caption
        color={colors.textPrimary}
        size={13}
        value={props.label}
        weight="700"
      />
      <Icon color={colors.textSecondary} name="chevron-down" size={16} />
    </Touchable>
  );
}

export default ExpenseMonthButton;
