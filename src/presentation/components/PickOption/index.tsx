import { StyleSheet } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PickOptionProps {
  label: string;
  meta: string;
  onPress: () => void;
  selected: boolean;
  testID: string;
}

// Spec 184 (artboard "Web · Adicionar tarefas de um modelo"): a template of the picker: min h60, radius 14, padding 10/14, the picked
// one with a 2 px accent line on the soft accent, the others a 1 px line; the name 14/800 and "House · 6 tasks · from the app"
// 12/700. A plain pressable with `aria-pressed` (selected), never the kit radio group.
const OPTION = { minHeight: 60, padding: 14, radius: 14 };

function PickOption(props: PickOptionProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: props.selected ? colors.accentSoft : colors.surface,
      borderColor: props.selected ? colors.accent : colors.border,
      borderRadius: OPTION.radius,
      borderWidth: props.selected ? 2 : 1,
      gap: 2,
      justifyContent: "center",
      minHeight: OPTION.minHeight,
      paddingHorizontal: OPTION.padding,
      paddingVertical: 10,
    },
  });

  return (
    <Touchable
      accessibilityLabel={`${props.label}, ${props.meta}`}
      accessibilityRole="button"
      focusRadius={OPTION.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={props.selected}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Body
        size={14}
        testID={`${props.testID}-name`}
        value={props.label}
        weight="800"
      />
      <Text.Caption
        size={12}
        testID={`${props.testID}-meta`}
        tone="secondary"
        value={props.meta}
        weight="700"
      />
    </Touchable>
  );
}

export default PickOption;
