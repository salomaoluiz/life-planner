import { View } from "react-native";

import {
  AmountText,
  Divider,
  IconTile,
  ListItem,
  ProgressBar,
  Text,
  Touchable,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import InvestmentsSummaryUIModel from "@screens/Home/models/InvestmentsSummaryUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

interface Props {
  data: InvestmentsSummaryUIModel;
  onIncomePress: () => void;
  onMaturityPress: (assetId: string) => void;
  onOverduePress: () => void;
  onSuggestionsPress: () => void;
}

// The income of the month (received + to receive, spec 134), the suggestions to confirm and the next fixed income maturity (109 FR 8-10).
function IncomeBlock({
  data,
  onIncomePress,
  onMaturityPress,
  onOverduePress,
  onSuggestionsPress,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { income, maturity } = data;

  return (
    <View style={styles.block}>
      <View style={styles.stack}>
        <Touchable
          accessibilityRole="button"
          onPress={onIncomePress}
          style={styles.stack}
        >
          <Text.Overline
            value={t("home.investments.income", { month: income.monthName })}
          />
          <AmountText
            currency={DEFAULT_CURRENCY}
            size="heading"
            testID={homeTestIds.investmentsIncome}
            tone={income.isEmpty ? "primary" : "income"}
            type={income.isEmpty ? undefined : "INCOME"}
            value={income.grandTotalCents}
          />
          {income.isEmpty ? null : (
            <ProgressBar
              accessibilityLabel={splitLine(income, t, localeTag)}
              progress={income.progress}
              testID={homeTestIds.investmentsIncomeProgress}
            />
          )}
          <Text.Caption
            testID={homeTestIds.investmentsIncomeToReceive}
            tone="secondary"
            value={splitLine(income, t, localeTag)}
          />
        </Touchable>
        {income.overdueCount > 0 ? (
          <Touchable
            accessibilityRole="button"
            onPress={onOverduePress}
            testID={homeTestIds.investmentsIncomeOverdue}
          >
            <Text.Caption
              bold
              tone="warning"
              value={t(
                pluralKey(
                  "home.investments.incomeOverdue",
                  income.overdueCount,
                ),
                { count: income.overdueCount },
              )}
            />
          </Touchable>
        ) : null}
        {income.pendingSuggestions > 0 ? (
          <Touchable
            accessibilityRole="button"
            onPress={onSuggestionsPress}
            testID={homeTestIds.investmentsSuggestions}
          >
            <Text.Caption
              bold
              value={t(
                pluralKey(
                  "home.investments.suggestions",
                  income.pendingSuggestions,
                ),
                { count: income.pendingSuggestions },
              )}
            />
          </Touchable>
        ) : null}
      </View>
      <Divider />
      <Text.Overline value={t("home.investments.nextMaturity")} />
      {maturity ? (
        <ListItem
          leading={<IconTile name="calendar-month-outline" tone="warning" />}
          onPress={() => onMaturityPress(maturity.assetId)}
          subtitle={
            maturity.days === 0
              ? t("home.investments.dueToday", { date: maturity.dateLabel })
              : t(pluralKey("home.investments.dueIn", maturity.days), {
                  date: maturity.dateLabel,
                  days: maturity.days,
                })
          }
          testID={homeTestIds.investmentsNextMaturity}
          title={maturity.name}
          trailing={
            <View style={styles.end}>
              <Text.BodyStrong
                tabular
                value={formatAmount(
                  maturity.netEstimatedCents,
                  localeTag,
                  maturity.currency,
                )}
              />
              <Text.Caption
                tone="secondary"
                value={t("home.investments.netEstimated")}
              />
            </View>
          }
        />
      ) : (
        <Text.Caption
          tone="secondary"
          value={t("home.investments.noMaturity")}
        />
      )}
    </View>
  );
}

function splitLine(
  income: InvestmentsSummaryUIModel["income"],
  t: ReturnType<typeof useTranslation>["t"],
  localeTag: string,
) {
  const received = formatAmount(
    income.receivedCents,
    localeTag,
    DEFAULT_CURRENCY,
  );
  const planned = formatAmount(
    income.plannedCents,
    localeTag,
    DEFAULT_CURRENCY,
  );

  switch (income.variant) {
    case "empty":
      return t("home.investments.noIncome");
    case "plannedOnly":
      return t("home.investments.incomePlannedOnly", { planned });
    case "receivedOnly":
      return t("home.investments.incomeReceivedOnly", { received });
    default:
      return t("home.investments.incomeSplit", { planned, received });
  }
}

export default IncomeBlock;
