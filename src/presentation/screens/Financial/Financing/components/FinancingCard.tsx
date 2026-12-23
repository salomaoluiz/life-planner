import { View } from "react-native";

import { Badge, Card, ProgressBar, Text } from "@components";
import { FinancingSummaryEntity } from "@domain/entities/financial/FinancingEntity";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import {
  currentStatus,
  formatMoney,
  formatRate,
  MODE_KEYS,
  monthText,
  shortMonthText,
} from "../models/financingFormat";
import useStyles from "../styles";
import financingTestIds from "../testIds";

interface Props {
  accountName?: string;
  financing: FinancingSummaryEntity;
  languageTag: string;
  onPress: (id: string) => void;
  today: string;
}

// Spec 167 FR 29: one card of the list (active, or the short card of a paid off financing).
function FinancingCard({
  accountName,
  financing,
  languageTag,
  onPress,
  today,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const pill = currentStatus(financing.current);
  const month = monthText(today.slice(0, 7), languageTag);
  const isDone = financing.status !== "ACTIVE";
  const isFixed = financing.termKind === "FIXED_INSTALLMENT";

  return (
    <View style={styles.card}>
      <Card
        accessibilityLabel={financing.name}
        onPress={() => onPress(financing.id)}
        testID={financingTestIds.card(financing.id)}
      >
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderText}>
              <Text.Heading value={financing.name} />
              <Text.Caption
                tone="secondary"
                value={t("financial.financing.card.meta", {
                  account: accountName ?? "",
                  day: financing.paymentDay,
                  mode: isFixed
                    ? t("financial.financing.card.fixedMeta")
                    : t(MODE_KEYS[financing.mode]),
                })}
              />
            </View>
            {pill && !isDone ? (
              <Badge label={t(pill.labelKey, { month })} tone={pill.tone} />
            ) : null}
          </View>
          {isDone ? (
            <Text.Body
              value={t("financial.financing.paidOff", {
                month: financing.paidOffMonth
                  ? shortMonthText(financing.paidOffMonth, languageTag)
                  : "",
              })}
            />
          ) : (
            <>
              <View style={styles.cardMoney}>
                <View>
                  <Text.Caption
                    tone="secondary"
                    value={t("financial.financing.balance")}
                  />
                  <Text.Display
                    value={formatMoney(financing.balance, languageTag)}
                  />
                </View>
                <View>
                  <Text.Caption
                    tone="secondary"
                    value={
                      isFixed
                        ? t("financial.financing.card.fixed")
                        : t("financial.financing.card.next", { month })
                    }
                  />
                  <Text.Heading
                    tone="expense"
                    value={formatMoney(
                      financing.current?.installment ?? 0,
                      languageTag,
                    )}
                  />
                </View>
              </View>
              <ProgressBar
                accessibilityLabel={t("financial.financing.card.progress", {
                  amount: formatMoney(financing.amortizedTotal, languageTag),
                  percent: Math.round(financing.percentPaidBp / 100),
                })}
                progress={financing.percentPaidBp / 10000}
              />
              <Text.Caption
                tone="secondary"
                value={t("financial.financing.card.progress", {
                  amount: formatMoney(financing.amortizedTotal, languageTag),
                  percent: Math.round(financing.percentPaidBp / 100),
                })}
              />
              <Text.Caption
                tone="secondary"
                value={t(
                  pluralKey(
                    "financial.financing.remaining",
                    financing.remainingInstallments,
                  ),
                  {
                    count: financing.remainingInstallments,
                    month: financing.lastMonth
                      ? shortMonthText(financing.lastMonth, languageTag)
                      : "",
                  },
                )}
              />
              {isFixed && financing.current ? (
                <Text.Caption
                  testID={financingTestIds.cardAmortization(financing.id)}
                  tone="secondary"
                  value={t("financial.financing.card.amortizationRising", {
                    amount: formatMoney(
                      financing.current.amortization,
                      languageTag,
                    ),
                  })}
                />
              ) : null}
            </>
          )}
          <View style={styles.cardFooter}>
            <Text.Caption
              tone="secondary"
              value={
                financing.rateUnit === "MONTH"
                  ? t("financial.financing.rate.summaryMonth", {
                      rate: formatRate(financing.rateValue, languageTag),
                    })
                  : t("financial.financing.rate.summaryYear", {
                      monthly: formatRate(financing.monthlyRate, languageTag),
                      rate: formatRate(financing.rateValue, languageTag),
                    })
              }
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.financing.card.interestPaid", {
                amount: formatMoney(financing.interestPaid, languageTag),
              })}
            />
          </View>
        </View>
      </Card>
    </View>
  );
}

export type { Props as FinancingCardProps };
export default FinancingCard;
