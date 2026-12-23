import { Ref, useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { formatAmount, parseCents } from "@components/AmountText/formatAmount";
import FieldShell from "@components/FieldShell";
import FocusRing from "@components/FocusRing";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag } from "@presentation/i18n";

export interface AmountInputProps {
  currency: CurrencyCode;
  /** Read only: the value is calculated from other fields (spec 145) */
  disabled?: boolean;
  error?: string;
  /** A hint under the field (spec 171) */
  helper?: string;
  /** Lets the screen focus the field */
  inputRef?: Ref<TextInput>;
  label: string;
  onChange: (cents: number) => void;
  /** Selects the whole value so typing replaces it (a suggestion filled it, spec 129) */
  selectAll?: boolean;
  /** `compact` uses the heading type for dense rows (spec 146); default is the display type */
  size?: "compact" | "default";
  testID?: string;
  tone?: "expense" | "income" | "neutral";
  value: number;
}

function AmountInput(props: AmountInputProps) {
  const { colors, radius, spacing, typography } = useKitTheme();
  const localeTag = useLocaleTag();
  const [focused, setFocused] = useState(false);
  // `selectAll` replaces the value on the first keystroke only; later digits append (cents entry).
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    if (props.selectAll) {
      setTyped(false);
    }
  }, [props.selectAll]);
  const display = formatAmount(props.value, localeTag, props.currency);
  const color = {
    expense: colors.expense,
    income: colors.income,
    neutral: colors.textPrimary,
  }[props.tone ?? "neutral"];
  const styles = StyleSheet.create({
    input: {
      ...(props.size === "compact" ? typography.heading : typography.display),
      color,
      fontVariant: ["tabular-nums"],
      paddingVertical: spacing.sm,
      textAlign: "center",
    },
  });

  return (
    <FieldShell
      error={props.error}
      helper={props.helper}
      label={props.label}
      testID={props.testID}
    >
      <View>
        <TextInput
          accessibilityHint={props.error}
          accessibilityLabel={props.label}
          editable={!props.disabled}
          keyboardType="number-pad"
          nativeID={props.testID}
          onBlur={() => setFocused(false)}
          onChangeText={(text) => {
            setTyped(true);
            props.onChange(parseCents(text));
          }}
          onFocus={() => setFocused(true)}
          ref={props.inputRef}
          selection={{
            end: display.length,
            start: props.selectAll && !typed ? 0 : display.length,
          }}
          style={styles.input}
          testID={props.testID}
          value={display}
        />
        <FocusRing radius={radius.md} visible={focused} />
      </View>
    </FieldShell>
  );
}

export default AmountInput;
