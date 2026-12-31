import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface StatMiniProps {
  label: string;
  testID?: string;
  /** `expense`: the value takes the danger colour (the missed count) */
  tone?: "default" | "expense";
  value: string;
}

const RADIUS = 10;

/** Spec 183 (artboards "Resumo", person card and occurrences dialog): the mini tile of a count, a label 11/700 over a value
 * 18/800 on the raised fill (radius 10, padding 8x10). The value carries the id so a `text:` assertion matches it. */
function StatMini(props: StatMiniProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.background,
      borderRadius: RADIUS,
      flex: 1,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
  });

  return (
    <View style={styles.root} testID={props.testID && `${props.testID}-tile`}>
      <Text.Caption
        color={colors.textSecondary}
        size={11}
        testID={props.testID && `${props.testID}-label`}
        value={props.label}
        weight="700"
      />
      <Text.Display
        color={props.tone === "expense" ? colors.expense : colors.textPrimary}
        size={18}
        testID={props.testID}
        value={props.value}
        weight="800"
      />
    </View>
  );
}

export default StatMini;
