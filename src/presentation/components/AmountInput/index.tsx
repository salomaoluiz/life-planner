import { Ref, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { formatAmount, parseCents } from "@components/AmountText/formatAmount";
import FieldShell from "@components/FieldShell";
import FocusRing from "@components/FocusRing";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag } from "@presentation/i18n";

export interface AmountInputProps {
  /** The field takes focus when it appears (spec 136: the reader sheet opens ready for the price) */
  autoFocus?: boolean;
  currency: CurrencyCode;
  error?: string;
  /** Lets the screen focus the field */
  inputRef?: Ref<TextInput>;
  label: string;
  onChange: (cents: number) => void;
  /** Selects the whole value so typing replaces it (a suggestion filled it, spec 129) */
  selectAll?: boolean;
  testID?: string;
  tone?: "expense" | "income" | "neutral";
  value: number;
}

function AmountInput(props: AmountInputProps) {
  const { colors, radius, spacing, typography } = useKitTheme();
  const localeTag = useLocaleTag();
  const [focused, setFocused] = useState(false);
  const display = formatAmount(props.value, localeTag, props.currency);
  const color = {
    expense: colors.expense,
    income: colors.income,
    neutral: colors.textPrimary,
  }[props.tone ?? "neutral"];
  const styles = StyleSheet.create({
    input: {
      ...typography.display,
      color,
      fontVariant: ["tabular-nums"],
      paddingVertical: spacing.sm,
      textAlign: "center",
    },
  });

  return (
    <FieldShell error={props.error} label={props.label} testID={props.testID}>
      <View>
        <TextInput
          accessibilityHint={props.error}
          accessibilityLabel={props.label}
          autoFocus={props.autoFocus}
          keyboardType="number-pad"
          nativeID={props.testID}
          onBlur={() => setFocused(false)}
          onChangeText={(text) => props.onChange(parseCents(text))}
          onFocus={() => setFocused(true)}
          ref={props.inputRef}
          selection={{
            end: display.length,
            start: props.selectAll ? 0 : display.length,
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
