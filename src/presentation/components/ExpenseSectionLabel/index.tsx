import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface ExpenseSectionLabelProps {
  label: string;
  /** `compact` is the phone sheet label (11 px) */
  size?: "compact" | "default";
  testID?: string;
  /** `suggestions` is the amber "SUGGESTIONS" label; `muted` the grey "ALL · 90 DAYS" one (6 px of air above it) */
  tone: "muted" | "suggestions";
}

// Spec 187 (artboards "Web · Rotina Gastos" modal, "Celular · Gastos" sheet): the small caps label over a group of candidates, 12/800
// (11/800 on the phone) in amber for the suggestions and in muted grey for "all"; the text is written in capitals by the caller.
function ExpenseSectionLabel(props: ExpenseSectionLabelProps) {
  const { colors, isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const muted = props.tone === "muted";
  const styles = StyleSheet.create({
    root: { paddingTop: muted && props.size !== "compact" ? 6 : 0 },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      <Text.Caption
        color={muted ? colors.textSecondary : palette.suggestionsLabel}
        size={props.size === "compact" ? 11 : 12}
        value={props.label}
        weight="800"
      />
    </View>
  );
}

export default ExpenseSectionLabel;
