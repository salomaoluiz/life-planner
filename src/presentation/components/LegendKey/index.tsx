import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface LegendKeyProps {
  /** `planned`: a 14x10 bar swatch in the accent, `done`: a 14x6 one in income, `mean`: a 2x14 tick; spec 183 (the summary
   * chart): `summaryDone` a 12x12 solid square in income, `summaryMissed` a 12x12 one with the soft red fill and a 1.5 px
   * dashed line, radius 3 */
  kind: "done" | "mean" | "planned" | "summaryDone" | "summaryMissed";
  label: string;
  testID?: string;
}

// Spec 176: one key of the legend of a `MarkerBar` ("Planned", "Done so far", "Average 11.3").
function LegendKey(props: LegendKeyProps) {
  const { colors, spacing } = useKitTheme();
  const swatches = {
    done: {
      backgroundColor: colors.income,
      borderRadius: 3,
      height: 6,
      width: 14,
    },
    mean: { backgroundColor: colors.textPrimary, height: 14, width: 2 },
    planned: {
      backgroundColor: colors.accent,
      borderRadius: 3,
      height: 10,
      width: 14,
    },
    summaryDone: {
      backgroundColor: colors.income,
      borderRadius: 3,
      height: 12,
      width: 12,
    },
    summaryMissed: {
      backgroundColor: colors.expenseSoft,
      borderColor: colors.expense,
      borderRadius: 3,
      borderStyle: "dashed" as const,
      borderWidth: 1.5,
      height: 12,
      width: 12,
    },
  };
  const styles = StyleSheet.create({
    root: { alignItems: "center", flexDirection: "row", gap: spacing.xxs + 2 },
    swatch: swatches[props.kind],
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View
        accessibilityElementsHidden
        style={styles.swatch}
        testID={props.testID && `${props.testID}-swatch`}
      />
      <Text.Caption value={props.label} />
    </View>
  );
}

export default LegendKey;
