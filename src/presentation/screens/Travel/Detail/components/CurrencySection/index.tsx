import { ScrollView, View } from "react-native";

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
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import { useCurrencySectionViewModel } from "@screens/Travel/Detail/hooks";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.currency;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 162 section 8 ("Câmbio e carteiras"): right after the budget. Three tiles (plan, average cost, held in wallets),
// the wallets and the purchases; after the trip the plan tile gives way to the leftover and the exchange result. The
// below / above chip is always text, never only a color; the bar carries an accessibility label.
function CurrencySection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useCurrencySectionViewModel(trip, canWrite);
  const view = vm.view;

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }
  function foreign(minor: number): string {
    return formatAmount(minor, vm.languageTag, vm.currency as CurrencyCode);
  }
  function rate(value: null | string): string {
    return value ? brl(Math.round(Number(value) * 100)) : "";
  }

  function renderPlanTile() {
    if (!view) {
      return null;
    }

    const plan = view.plan;

    if (view.leftover) {
      return (
        <View style={styles.tile} testID={ids.leftover}>
          <Text.Caption tone="secondary" value={t("travel.currency.title")} />
          <Text.Heading
            value={t("travel.currency.leftover", {
              amount: foreign(view.leftover.amount),
            })}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.currency.heldBrl", {
              brl: brl(view.leftover.brl),
            })}
          />
          {view.exchangeResult ? (
            <Text.BodyStrong
              testID={ids.result}
              value={t("travel.currency.exchangeResult", {
                brl: brl(view.exchangeResult.brl),
              })}
            />
          ) : null}
          {vm.canEdit && vm.showLeftover ? (
            <View style={styles.headerActions}>
              <Button.Primary
                label={t("travel.currency.exchangeBack.title")}
                onPress={vm.onExchangeBack}
                testID={ids.exchangeBack}
              />
              <Button.Ghost
                label={t("travel.currency.keep")}
                onPress={vm.onKeepLeftover}
                testID={ids.keep}
              />
            </View>
          ) : null}
        </View>
      );
    }
    if (!plan) {
      return (
        <View style={styles.tile} testID={ids.tilePlan}>
          <Text.Caption tone="secondary" value={t("travel.currency.title")} />
          {vm.canEdit ? (
            <Button.Secondary
              label={t("travel.currency.plan.set")}
              onPress={vm.onPlan}
              testID={ids.plan}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.tile} testID={ids.tilePlan}>
        <Text.Caption
          tone="secondary"
          value={t("travel.currency.plan.title", {
            amount: foreign(plan.target),
          })}
        />
        {plan.finished ? (
          <Text.BodyStrong
            value={t("travel.currency.plan.result", {
              bought: foreign(plan.bought),
              target: foreign(plan.target),
            })}
          />
        ) : (
          <>
            <Text.BodyStrong
              value={t("travel.currency.plan.bought", {
                amount: foreign(plan.bought),
                percent: vm.boughtPercent,
              })}
            />
            <LimitBar
              accessibilityLabel={t("travel.currency.plan.bought", {
                amount: foreign(plan.bought),
                percent: vm.boughtPercent,
              })}
              consumedPct={vm.boughtPercent}
              projectedPct={0}
              tone="accent"
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.currency.plan.left", {
                amount: foreign(plan.left),
                months: plan.monthsLeft,
                perMonth: foreign(plan.perMonth),
              })}
            />
          </>
        )}
        {vm.canEdit ? (
          <Button.Ghost
            inline
            label={t("travel.currency.plan.title", {
              amount: foreign(plan.target),
            })}
            onPress={vm.onPlan}
            testID={ids.plan}
          />
        ) : null}
      </View>
    );
  }

  function renderTiles() {
    if (!view) {
      return null;
    }

    return (
      <View style={styles.tiles}>
        {renderPlanTile()}
        <View style={styles.tile} testID={ids.tileAverage}>
          <Text.Caption tone="secondary" value={t("travel.currency.average")} />
          {vm.average ? (
            <>
              <Text.Heading value={rate(vm.average)} />
              {vm.versusToday && view.todayRate ? (
                <Badge
                  label={t(
                    vm.versusToday.below
                      ? "travel.currency.belowToday"
                      : "travel.currency.aboveToday",
                    {
                      percent: vm.versusToday.percent,
                      rate: rate(view.todayRate),
                    },
                  )}
                  tone={vm.versusToday.below ? "income" : "warning"}
                />
              ) : (
                <Text.Caption
                  tone="secondary"
                  value={t("travel.currency.noRate")}
                />
              )}
            </>
          ) : (
            <Text.Caption tone="secondary" value={t("travel.currency.empty")} />
          )}
        </View>
        <View style={styles.tile} testID={ids.tileHeld}>
          <Text.Caption tone="secondary" value={t("travel.currency.held")} />
          <AmountText
            currency={vm.currency as CurrencyCode}
            size="heading"
            value={view.held}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.currency.heldBrl", { brl: brl(view.heldBrl) })}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.currency.averageHint")}
          />
        </View>
      </View>
    );
  }

  function renderWallets() {
    if (!view) {
      return null;
    }

    return (
      <View style={styles.wallets}>
        <Text.Overline value={t("travel.currency.wallets")} />
        {view.wallets.map((wallet, index) => (
          <View
            key={wallet.accountId}
            style={styles.wallet}
            testID={ids.wallet(index)}
          >
            <View style={styles.walletName}>
              <Text.BodyStrong value={wallet.name} />
              <Text.Caption
                tone="secondary"
                value={[
                  wallet.type,
                  wallet.owner === "FAMILY"
                    ? (wallet.ownerName ??
                      t("travel.currency.wallet.ownerFamily"))
                    : t("travel.currency.wallet.ownerUser"),
                  wallet.average
                    ? t("travel.currency.wallet.average", {
                        rate: rate(wallet.average),
                      })
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            </View>
            <AmountText
              currency={vm.currency as CurrencyCode}
              size="body"
              value={wallet.balance}
            />
            {vm.canEdit ? (
              <>
                <Button.Secondary
                  label={t("travel.currency.count.title")}
                  onPress={() => vm.onCount(wallet.accountId)}
                  testID={ids.count}
                />
                <Button.Ghost
                  inline
                  label={t("travel.currency.wallet.unmark")}
                  onPress={() => vm.onUnmark(wallet.accountId)}
                  testID={ids.walletUnmark(index)}
                />
              </>
            ) : null}
          </View>
        ))}
        {vm.canEdit ? (
          <View style={styles.headerActions}>
            <Button.Secondary
              label={t("travel.currency.wallet.create")}
              onPress={vm.onCreateWallet}
              testID={ids.walletCreate}
            />
            <Button.Secondary
              label={t("travel.currency.wallet.mark")}
              onPress={vm.onMarkWallet}
              testID={ids.walletMark}
            />
          </View>
        ) : null}
      </View>
    );
  }

  function renderPurchases() {
    if (!view || view.purchases.length === 0) {
      return null;
    }

    return (
      <View style={styles.purchases}>
        <Text.Overline value={t("travel.currency.purchases.title")} />
        <ScrollView horizontal>
          <View style={{ minWidth: 520 }}>
            {view.purchases.map((purchase, index) => (
              <View
                key={purchase.transferId}
                style={styles.purchase}
                testID={ids.purchase(index)}
              >
                <View style={styles.purchaseCell}>
                  <Text.Caption tone="secondary" value={purchase.date} />
                </View>
                <View style={styles.purchaseCell}>
                  <Text.Body value={purchase.fromAccountName ?? "—"} />
                </View>
                <View style={styles.purchaseCell}>
                  <Text.Body value={brl(purchase.paid + purchase.fee)} />
                </View>
                <View style={styles.purchaseCell}>
                  <Text.Body
                    value={
                      purchase.received === null
                        ? t("travel.currency.purchases.waiting")
                        : foreign(purchase.received)
                    }
                  />
                </View>
                <View style={styles.purchaseCell}>
                  <Text.Caption tone="secondary" value={rate(purchase.rate)} />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
        <Text.Caption
          tone="secondary"
          value={t("travel.currency.purchases.hint")}
        />
      </View>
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
    if (!view) {
      return null;
    }

    return (
      <View style={styles.body}>
        {renderTiles()}
        {vm.isEmpty ? (
          <Callout testID={ids.empty} tone="neutral">
            <Text.Body value={t("travel.currency.purchases.empty")} />
          </Callout>
        ) : null}
        {renderWallets()}
        {renderPurchases()}
      </View>
    );
  }

  if (vm.hidden) {
    return null;
  }

  return (
    <Card testID={ids.section}>
      <View style={{ gap: 16 }}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text.Heading
              accessibilityRole="header"
              value={t("travel.currency.title")}
            />
          </View>
          {vm.canEdit && view ? (
            <View style={styles.headerActions}>
              <Button.Secondary
                label={
                  view.plan?.alertRate
                    ? t("travel.currency.alert.label", {
                        currency: vm.currency,
                        rate: rate(view.plan.alertRate),
                      })
                    : t("travel.currency.alert.set")
                }
                onPress={vm.onAlert}
                testID={ids.alert}
              />
              <Button.Primary
                label={t("travel.currency.buy.title")}
                onPress={vm.onBuy}
                testID={ids.buy}
              />
            </View>
          ) : null}
        </View>
        {renderBody()}
      </View>
    </Card>
  );
}

export default CurrencySection;
