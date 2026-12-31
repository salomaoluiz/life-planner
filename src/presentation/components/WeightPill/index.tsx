import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface WeightPillProps {
  label: string;
  testID?: string;
}

// Spec 184 (artboards "Web · Nova rotina" and "Web · Salvar como modelo"): the weight of a task, h26, padding 0 10, radius 13,
// page fill, 12/800.
const PILL = { height: 26, padding: 10, radius: 13 };

function WeightPill({ label, testID }: WeightPillProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: PILL.radius,
      height: PILL.height,
      justifyContent: "center",
      paddingHorizontal: PILL.padding,
    },
  });

  return (
    <View style={styles.root}>
      <Text.Caption size={12} testID={testID} value={label} weight="800" />
    </View>
  );
}

export default WeightPill;
