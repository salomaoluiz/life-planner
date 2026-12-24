import { StyleSheet } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ActionMenuItemProps {
  destructive?: boolean;
  disabled?: boolean;
  /** The entry the menu is about (View history): accent-soft fill, accent text in 800 */
  emphasis?: boolean;
  /** A 16 px glyph before the label */
  icon?: string;
  label: string;
  onPress?: () => void;
  testID?: string;
}

const HEIGHT = 44;
const RADIUS = 10;

/** Spec 182 (artboard "Detalhe da rotina com sequência", the task menu): one entry of a popover menu, 44 px high, radius
 * 10, padding 0x12, 14/700; the emphasised one is 14/800 in the accent text on the accent-soft fill with a 16 px icon. */
function ActionMenuItem(props: ActionMenuItemProps) {
  const { colors } = useKitTheme();
  let ink = colors.textPrimary;

  if (props.emphasis) {
    ink = colors.accentText;
  } else if (props.destructive) {
    ink = colors.expense;
  }

  const styles = StyleSheet.create({
    row: {
      alignItems: "center",
      backgroundColor: props.emphasis ? colors.accentSoft : undefined,
      borderRadius: RADIUS,
      flexDirection: "row",
      gap: 8,
      height: HEIGHT,
      paddingHorizontal: 12,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      disabled={props.disabled}
      focusRadius={RADIUS}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.row}
      testID={props.testID}
    >
      {props.icon ? <Icon color={ink} name={props.icon} size={16} /> : null}
      <Text.Body
        color={ink}
        numberOfLines={1}
        size={14}
        value={props.label}
        weight={props.emphasis ? "800" : "700"}
      />
    </Touchable>
  );
}

export default ActionMenuItem;
