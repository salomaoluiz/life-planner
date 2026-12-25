import { useState } from "react";
import { StyleSheet, TextInput } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";
import { getFontStyle } from "@presentation/theme/constants/typography";

export interface QuantityBoxProps {
  disabled?: boolean;
  error?: boolean;
  height: number;
  label: string;
  onChange: (text: string) => void;
  paddingHorizontal: number;
  testID?: string;
  value: string;
  width?: number;
}

// Spec 186: the quantity field of the stock rows: a plain box of radius 10 with a 1 px line (the accent while it has the focus,
// the danger color when wrong), a 14 px text and a decimal keypad. `label` is its accessible name; the id is also its `nativeID`.
function QuantityBox(props: QuantityBoxProps) {
  const { colors, fontsLoaded, typography } = useKitTheme();
  const [focused, setFocused] = useState(false);
  let border = colors.border;

  if (props.error) {
    border = colors.expense;
  } else if (focused) {
    border = colors.accent;
  }

  const styles = StyleSheet.create({
    input: {
      ...typography.body,
      ...getFontStyle("500", fontsLoaded),
      backgroundColor: colors.surface,
      borderColor: border,
      borderRadius: 10,
      borderWidth: 1,
      color: colors.textPrimary,
      fontSize: 14,
      height: props.height,
      paddingHorizontal: props.paddingHorizontal,
      paddingVertical: 0,
      ...(props.width ? { width: props.width } : { flex: 1 }),
    },
  });

  return (
    <TextInput
      accessibilityLabel={props.label}
      editable={!props.disabled}
      inputMode="decimal"
      keyboardType="decimal-pad"
      nativeID={props.testID}
      onBlur={() => setFocused(false)}
      onChangeText={props.onChange}
      onFocus={() => setFocused(true)}
      selectTextOnFocus
      style={styles.input}
      testID={props.testID}
      value={props.value}
    />
  );
}

export default QuantityBox;
