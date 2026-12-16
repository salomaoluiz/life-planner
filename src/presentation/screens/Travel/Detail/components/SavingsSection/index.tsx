import { View } from "react-native";

import {
  AmountText,
  Badge,
  Button,
  Callout,
  Card,
  ErrorState,
  LimitBar,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { SavingsSource } from "@domain/entities/travel/TripSavingsEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { useSavingsSectionViewModel } from "@screens/Travel/Detail/hooks";
import { stateTone } from "@screens/Travel/models/savingsModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.savings;
const BADGE_TONE = {
  accent: "income",
  neutral: "neutral",
  warning: "warning",
} as const;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 161 section 8 ("Meta de economia"): right before the budget. The state is always text, never only a color; the
// stacked bar has an accessibility label with its three parts.
function SavingsSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useSavingsSectionViewModel(trip, canWrite);

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function sourceDetail(source: SavingsSource): string {
    const parts: string[] = [];

    if (source.kind === "ASSET" && source.valueKind === "NET_ESTIMATE") {
      parts.push(t("travel.savings.netEstimate"));
    }
    if (source.cap !== null) {
      parts.push(t("travel.savings.capped", { amount: brl(source.cap) }));
    }
    if (source.rateMissing) {
      parts.push(t("travel.savings.noRate"));
    }

    return parts.join(" · ");
  }

  function renderSources() {
    const goal = vm.goal;

    if (!goal || goal.sources.length === 0) {
      return null;
    }

    return (
      <View style={styles.sources}>
        <Text.Overline value={t("travel.savings.sources")} />
        {goal.sources.map((source, index) => (
          <View
            key={source.id}
            style={styles.source}
            testID={ids.source(index)}
          >
            <View style={styles.sourceName}>
              <Text.BodyStrong value={source.name} />
              {sourceDetail(source) ? (
                <Text.Caption tone="secondary" value={sourceDetail(source)} />
              ) : null}
            </View>
            <View style={styles.sourceValue}>
              <AmountText currency="BRL" size="body" value={source.value} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  function renderPlan() {
    const goal = vm.goal;

    if (!goal || goal.state === "FINISHED" || goal.state === "DONE") {
      return null;
    }

    return (
      <View style={{ gap: 8 }}>
        <Callout testID={ids.perMonth} tone="neutral">
          <View style={styles.plan}>
            <View style={styles.planBlock}>
              <Text.Caption
                tone="secondary"
                value={t("travel.savings.perMonth")}
              />
              <AmountText
                currency="BRL"
                size="heading"
                value={goal.perMonth ?? 0}
              />
              <Text.Caption
                tone="secondary"
                value={t(
                  pluralKey("travel.savings.monthsLeft", goal.monthsLeft ?? 0),
                  {
                    count: goal.monthsLeft ?? 0,
                  },
                )}
              />
            </View>
            {goal.thisMonth !== null && goal.state !== "PLAN_ONLY" ? (
              <View style={styles.planBlock}>
                <Text.BodyStrong
                  value={t("travel.savings.thisMonth", {
                    needed: brl(goal.perMonth ?? 0),
                    saved: brl(goal.thisMonth),
                  })}
                />
              </View>
            ) : null}
          </View>
        </Callout>
        {goal.state === "BEHIND" && goal.previousMonth ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.savings.previousMonth", {
              needed: brl(goal.previousMonth.needed),
              saved: brl(goal.previousMonth.saved),
            })}
          />
        ) : null}
        {goal.state === "PLAN_ONLY" ? (
          <Text.Caption tone="secondary" value={t("travel.savings.planOnly")} />
        ) : null}
      </View>
    );
  }

  function renderGoal() {
    const goal = vm.goal;

    if (!goal || !vm.bar) {
      return null;
    }

    if (goal.state === "FINISHED" && goal.result) {
      return (
        <View style={{ gap: 8 }} testID={ids.result}>
          <Text.Heading
            value={t("travel.savings.result", {
              percent: Math.round(goal.result.percentBp / 100),
              target: brl(goal.target),
              total: brl(goal.result.total),
            })}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.savings.resultDetail", {
              date: vm.deadlineLabel,
              paid: brl(goal.result.alreadyPaid),
              saved: brl(goal.result.saved),
            })}
          />
        </View>
      );
    }

    const hasSources = goal.sources.length > 0;

    return (
      <View style={{ gap: 12 }}>
        {hasSources ? (
          <View style={{ gap: 8 }}>
            <View style={styles.percentRow}>
              <Text.Display testID={ids.percent} value={`${vm.percent}%`} />
              <Text.BodyStrong
                value={t("travel.savings.ofTarget", {
                  saved: brl(goal.alreadyPaid + goal.saved),
                  target: brl(goal.target),
                })}
              />
            </View>
            <LimitBar
              accessibilityLabel={t("travel.savings.barLabel", {
                left: Math.round(vm.bar.leftPct),
                paid: Math.round(vm.bar.paidPct),
                saved: Math.round(vm.bar.savedPct),
              })}
              consumedPct={vm.bar.paidPct}
              projectedPct={vm.bar.savedPct}
              testID={ids.bar}
              tone={goal.state === "BEHIND" ? "warning" : "accent"}
            />
            <View style={styles.legend}>
              <Text.Caption
                value={t("travel.savings.alreadyPaid", {
                  amount: brl(goal.alreadyPaid),
                })}
              />
              <Text.Caption
                value={t("travel.savings.saved", { amount: brl(goal.saved) })}
              />
              <Text.Caption
                value={t("travel.savings.left", { amount: brl(goal.left) })}
              />
            </View>
          </View>
        ) : null}
        {renderPlan()}
        {renderSources()}
      </View>
    );
  }

  function renderTransfer() {
    const goal = vm.goal;

    if (!goal || goal.state === "FINISHED" || goal.state === "DONE") {
      return null;
    }

    const transfer = goal.transfer;

    if (!transfer && !vm.canCreateTransfer) {
      return null;
    }

    return (
      <Card testID={ids.transfer.section}>
        <View style={{ gap: 12 }}>
          <View style={{ gap: 2 }}>
            <Text.Heading value={t("travel.savings.transfer.title")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.savings.transfer.hint")}
            />
          </View>
          {transfer ? (
            <Callout testID={ids.transfer.line} tone="neutral">
              <View style={styles.transfer}>
                <View style={styles.transferText}>
                  <Text.BodyStrong
                    value={t("travel.savings.transfer.line", {
                      from: transfer.fromAccountName,
                      to: transfer.toAccountName,
                    })}
                  />
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.savings.transfer.schedule", {
                      date: transfer.endDate ?? "",
                      day: transfer.dayOfMonth,
                    })}
                  />
                </View>
                <AmountText
                  currency="BRL"
                  size="body"
                  value={transfer.amount}
                />
              </View>
            </Callout>
          ) : null}
          {transfer?.belowNeed ? (
            <Callout role="alert" tone="warning">
              <Text.BodyStrong
                value={t("travel.savings.transfer.belowNeed", {
                  amount: brl(goal.perMonth ?? 0),
                })}
              />
              {vm.canAdjust ? (
                <Button.Primary
                  label={t("travel.savings.transfer.adjust", {
                    amount: brl(goal.perMonth ?? 0),
                  })}
                  onPress={vm.onAdjust}
                  testID={ids.adjust}
                />
              ) : null}
            </Callout>
          ) : null}
          {!transfer && vm.canCreateTransfer ? (
            <Button.Secondary
              label={t("travel.savings.transfer.create")}
              onPress={vm.onCreateTransfer}
              testID={ids.transfer.create}
            />
          ) : null}
          {goal.sources.some((source) => source.kind === "ASSET") ? (
            <Text.Caption
              tone="secondary"
              value={t("travel.savings.investmentsHint")}
            />
          ) : null}
        </View>
      </Card>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={ids.error}
        />
      );
    }
    if (vm.isEmpty) {
      return (
        <View style={styles.empty}>
          <Text.Body tone="secondary" value={t("travel.savings.createHint")} />
          {vm.canEdit ? (
            <Button.Primary
              label={t("travel.savings.create")}
              onPress={vm.onEdit}
              testID={ids.create}
            />
          ) : null}
        </View>
      );
    }

    return renderGoal();
  }

  if (vm.hidden) {
    return null;
  }

  const goal = vm.goal;

  return (
    <View style={styles.sectionRow}>
      <View style={styles.section}>
        <Card testID={ids.section}>
          <View style={{ gap: 16 }}>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text.Heading
                  accessibilityRole="header"
                  value={t("travel.savings.title")}
                />
                {goal ? (
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.savings.subtitle", {
                      amount: brl(goal.target),
                      date: vm.deadlineLabel,
                      mode: t(
                        goal.followBudget
                          ? "travel.savings.subtitleBudget"
                          : "travel.savings.subtitleFixed",
                      ),
                    })}
                  />
                ) : null}
              </View>
              {goal ? (
                <Badge
                  label={t(`travel.savings.state.${goal.state}` as never)}
                  testID={ids.state}
                  tone={BADGE_TONE[stateTone(goal.state)]}
                />
              ) : null}
              {vm.canEdit && goal ? (
                <Button.Secondary
                  label={t("travel.savings.edit")}
                  onPress={vm.onEdit}
                  testID={ids.edit}
                />
              ) : null}
            </View>
            {renderBody()}
          </View>
        </Card>
      </View>
      {goal ? <View style={styles.section}>{renderTransfer()}</View> : null}
    </View>
  );
}

export default SavingsSection;
