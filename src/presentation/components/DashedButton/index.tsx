import { StyleSheet } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface DashedButtonProps {
  label: string;
  onPress: () => void;
  testID?: string;
}

// Spec 186 (artboards "Web · Tarefa", "Celular · Tarefa"): "Add stock item": 44 px high, radius 12, a 1 px dashed line, the
// accent text 14/800 centered on the surface.
function DashedButton(props: DashedButtonProps) {
  const { colors, isDark } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: stockPalette(isDark).dashedBorder,
      borderRadius: 12,
      borderStyle: "dashed",
      borderWidth: 1,
      height: 44,
      justifyContent: "center",
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      focusRadius={12}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Body
        color={colors.accentText}
        size={14}
        value={props.label}
        weight="800"
      />
    </Touchable>
  );
}

export default DashedButton;
