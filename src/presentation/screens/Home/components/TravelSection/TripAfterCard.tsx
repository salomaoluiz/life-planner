import { View } from "react-native";

import { Button, Card, LimitBar, Text, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TravelAfterCardUIModel } from "@screens/Home/models/TravelHomeUIModel";
import homeTestIds from "@screens/Home/testIds";

import CardHead from "./CardHead";
import useStyles from "./styles";

interface Props {
  model: TravelAfterCardUIModel;
  onClosing: (id: string) => void;
  onComplete: (id: string) => void;
  onDismiss: (id: string) => void;
  onEstimated: (id: string) => void;
  onReport: (id: string) => void;
  onSettlement: (id: string) => void;
}

const BAR_TONES = {
  accent: "accent",
  error: "error",
  neutral: "accent",
  warning: "warning",
} as const;

// Spec 154 FR 15-16: the total spent against the budget, what is left to confirm or pay, "Complete trip" and the report.
function TripAfterCard({
  model,
  onClosing,
  onComplete,
  onDismiss,
  onEstimated,
  onReport,
  onSettlement,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { head } = model;
  const report = (
    <Button.Secondary
      label={t("home.travel.report")}
      onPress={() => onReport(head.id)}
      testID={homeTestIds.travelReport}
    />
  );

  return (
    <Card fill padding="md" testID={homeTestIds.travelCard("after")}>
      <View style={styles.card}>
        <CardHead
          head={head}
          onDismiss={model.canDismiss ? () => onDismiss(head.id) : undefined}
          subtitle={`${t(model.backLine.key, model.backLine.params)} · ${head.dates}`}
          testIDs={{ dismiss: homeTestIds.travelDismiss }}
        />
        <View style={styles.lines}>
          {model.closing ? (
            <Touchable
              accessibilityRole="button"
              onPress={() => onClosing(head.id)}
              testID={homeTestIds.travelClosing}
            >
              <View style={styles.line}>
                <Text.BodyStrong
                  tone="warning"
                  value={t(
                    pluralKey(
                      "home.travel.closing",
                      model.closing.pendingTotal,
                    ),
                    { count: model.closing.pendingTotal },
                  )}
                />
              </View>
            </Touchable>
          ) : null}
          {model.settlement ? (
            <Touchable
              accessibilityRole="button"
              onPress={() => onSettlement(head.id)}
              testID={homeTestIds.travelSettlement}
            >
              <View style={styles.line}>
                <Text.BodyStrong
                  tone="warning"
                  value={`${t(model.settlement.text.key, model.settlement.text.params)}${
                    model.settlement.more
                      ? t(
                          model.settlement.more.key,
                          model.settlement.more.params,
                        )
                      : ""
                  }`}
                />
              </View>
            </Touchable>
          ) : null}
          <View testID={homeTestIds.travelTotal}>
            <Text.Heading
              value={t("home.travel.totalSpent", { amount: model.totalText })}
            />
          </View>
          {model.budget ? (
            <>
              <LimitBar
                accessibilityLabel={t("home.travel.budgeted", {
                  amount: model.budget.totalText,
                  percent: model.budget.percent,
                })}
                consumedPct={model.budget.usedPct}
                projectedPct={0}
                tone={BAR_TONES[model.budget.tone]}
              />
              <Text.Caption
                tone="secondary"
                value={t("home.travel.budgeted", {
                  amount: model.budget.totalText,
                  percent: model.budget.percent,
                })}
              />
            </>
          ) : null}
          {model.estimatedCount > 0 ? (
            <Touchable
              accessibilityRole="button"
              onPress={() => onEstimated(head.id)}
            >
              <View style={styles.line}>
                <Text.Body
                  tone="warning"
                  value={t("home.travel.estimatedToConfirm", {
                    count: model.estimatedCount,
                  })}
                />
              </View>
            </Touchable>
          ) : null}
          {model.leftToPayText ? (
            <Text.Body
              tone="warning"
              value={t("home.travel.leftToPayBookings", {
                amount: model.leftToPayText,
              })}
            />
          ) : null}
        </View>
        <View style={styles.actions}>
          {model.canComplete ? (
            <Button.Primary
              label={t("home.travel.complete")}
              onPress={() => onComplete(head.id)}
              testID={homeTestIds.travelComplete}
            />
          ) : null}
          {model.reportIsPrimary ? (
            <Button.Primary
              label={t("home.travel.report")}
              onPress={() => onReport(head.id)}
              testID={homeTestIds.travelReport}
            />
          ) : (
            report
          )}
        </View>
      </View>
    </Card>
  );
}

export default TripAfterCard;
