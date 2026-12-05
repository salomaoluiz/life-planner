import { View } from "react-native";

import {
  AmountInput,
  Badge,
  Card,
  Spinner,
  Text,
  TextField,
} from "@components";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import useStyles from "./styles";

interface Props {
  local: {
    amountCents: number;
    currency: CurrencyCode;
    hasRateError: boolean;
    isFilled: boolean;
    isLoadingRate: boolean;
    onAmountChange: (cents: number) => void;
    onRateChange: (text: string) => void;
    rateDate: string;
    rateInvalid: boolean;
    rateText: string;
    visible: boolean;
  };
}

// "2027-04-14" → "14/04/2027" (pt) / "04/14/2027" (en): the day the rate belongs to.
function dayLabel(day: string, localeTag: string) {
  const [year, month, date] = day.split("-").map(Number);

  return new Intl.DateTimeFormat(localeTag, { dateStyle: "short" }).format(
    new Date(year, month - 1, date),
  );
}

// Spec 145 rule 9, 10: the amount in the trip currency and the rate "1 <CUR> in R$" (prefilled with the day's rate,
// editable). Only on a trip expense on a BRL source; the BRL value below becomes calculated while it is filled.
function LocalCurrencyBlock({ local }: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();

  if (!local.visible) {
    return null;
  }

  let helper = t("financial.localCurrency.rateHint", {
    date: dayLabel(local.rateDate, localeTag),
  });

  if (local.hasRateError) {
    helper = t("financial.localCurrency.rateError");
  }

  return (
    <Card
      padding={"md"}
      testID={transactionsTestIds.localBlock}
      variant={"raised"}
    >
      <View style={styles.root}>
        <View style={styles.header}>
          <Text.BodyStrong value={t("financial.localCurrency.title")} />
          <Badge label={local.currency} tone={"accent"} />
        </View>
        <AmountInput
          currency={local.currency}
          label={t("financial.localCurrency.original")}
          onChange={local.onAmountChange}
          testID={transactionsTestIds.localAmount}
          value={local.amountCents}
        />
        <View style={styles.row}>
          <View style={styles.rowEnd}>
            <TextField
              error={
                local.hasRateError || local.rateInvalid
                  ? t("financial.localCurrency.rateError")
                  : undefined
              }
              helper={helper}
              keyboardType={"decimal-pad"}
              label={t("financial.localCurrency.rate", {
                currency: local.currency,
              })}
              onChangeText={local.onRateChange}
              testID={transactionsTestIds.localRate}
              value={local.rateText}
            />
          </View>
          {local.isLoadingRate ? <Spinner /> : null}
        </View>
        {local.isFilled ? (
          <Badge
            label={t("financial.localCurrency.estimatedHint")}
            testID={transactionsTestIds.localEstimated}
            tone={"warning"}
          />
        ) : null}
      </View>
    </Card>
  );
}

export default LocalCurrencyBlock;
