import { StyleSheet, View } from "react-native";

import { AmountText, ProgressBar, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useKitTheme } from "@components/utils/useKitTheme";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import { MonthIncomeModalVM } from "../hooks";

interface Props {
  totals: NonNullable<MonthIncomeModalVM["totals"]>;
}

// The month total, "R$ X received · R$ Y to receive" and the bar: the numbers of the home card (spec 134 FR 10).
function IncomeSummary({ totals }: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({ root: { gap: spacing.xs } });
  const received = formatAmount(
    totals.receivedCents,
    localeTag,
    DEFAULT_CURRENCY,
  );
  const planned = formatAmount(
    totals.plannedCents,
    localeTag,
    DEFAULT_CURRENCY,
  );

  return (
    <View style={styles.root}>
      <AmountText
        currency={DEFAULT_CURRENCY}
        size="heading"
        tone={totals.totalCents > 0 ? "income" : "primary"}
        type={totals.totalCents > 0 ? "INCOME" : undefined}
        value={totals.totalCents}
      />
      <ProgressBar
        accessibilityLabel={t("home.investments.incomeSplit", {
          planned,
          received,
        })}
        progress={totals.progress}
      />
      <Text.Caption
        tone="secondary"
        value={t("home.investments.incomeSplit", { planned, received })}
      />
    </View>
  );
}

export default IncomeSummary;
