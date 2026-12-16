import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  ErrorState,
  ReadOnlyNotice,
  Screen,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import {
  ClosingGroup,
  TripClosing,
} from "@domain/entities/travel/TripClosingEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import travelTestIds from "@screens/Travel/testIds";

import { TripClosingVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.closing;
const PERCENT = 100;

function monthName(month: string | undefined, languageTag: string): string {
  if (!month) {
    return "";
  }

  const [year, number] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, number - 1, 1)));
}

function shortDate(date: string | undefined, languageTag: string): string {
  if (!date) {
    return "";
  }

  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function Wide({ vm }: AdaptiveViewProps<TripClosingVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { closing } = vm;

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function groupTitle(group: ClosingGroup): string {
    return group.kind === "CARD"
      ? t("travel.closing.group.card", {
          card: group.name,
          count: group.count,
          month: monthName(group.invoiceMonth, vm.languageTag),
        })
      : t("travel.closing.group.account", {
          account: group.name,
          count: group.count,
        });
  }

  function groupSubtitle(group: ClosingGroup): string {
    if (group.kind === "ACCOUNT") {
      return t("travel.closing.group.accountHint");
    }
    if (group.state === "CLOSED") {
      return t("travel.closing.group.closed", {
        date: shortDate(group.closingDate, vm.languageTag),
        due: shortDate(group.dueDate, vm.languageTag),
      });
    }

    return group.state === "PAID"
      ? t("travel.closing.group.paid")
      : t("travel.closing.group.open", {
          date: shortDate(group.closingDate, vm.languageTag),
        });
  }

  function listOfPending(view: TripClosing): string {
    const parts: string[] = [];
    const count = view.estimated.count + view.estimated.othersCount;

    if (count > 0) {
      parts.push(t("travel.closing.kind.ESTIMATES", { count }));
    }
    if (view.bookingsLeftToPay && view.bookingsLeftToPay.count > 0) {
      parts.push(
        t("travel.closing.kind.BOOKINGS", {
          count: view.bookingsLeftToPay.count,
        }),
      );
    }
    if (view.settlements?.pending) {
      parts.push(t("travel.closing.kind.SETTLEMENTS"));
    }
    if (view.leftovers.length > 0) {
      parts.push(t("travel.closing.kind.LEFTOVER"));
    }
    if (view.unpaid.count > 0) {
      parts.push(t("travel.closing.kind.UNPAID", { count: view.unpaid.count }));
    }

    return parts.join(", ");
  }

  function renderCheckButton(group: ClosingGroup) {
    if (closing?.readOnly) {
      return null;
    }

    return group.state === "CLOSED" ? (
      <Button.Primary
        label={t("travel.closing.checkInvoice")}
        onPress={() => vm.onCheck(group.key)}
        testID={ids.check(group.key)}
      />
    ) : (
      <Button.Secondary
        label={t("travel.closing.check")}
        onPress={() => vm.onCheck(group.key)}
        testID={ids.check(group.key)}
      />
    );
  }

  function renderEstimated(view: TripClosing) {
    const count = view.estimated.count + view.estimated.othersCount;

    if (count === 0) {
      return null;
    }

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.closing.estimated", { count })} />
          {view.estimated.groups.map((group) => (
            <View
              key={group.key}
              style={styles.group}
              testID={ids.group(group.key)}
            >
              <Text.BodyStrong value={groupTitle(group)} />
              <Text.Caption
                tone={group.state === "CLOSED" ? "warning" : "secondary"}
                value={groupSubtitle(group)}
              />
              {renderCheckButton(group)}
            </View>
          ))}
          {view.estimated.others.map((other) => (
            <Text.Caption
              key={other.userId}
              tone="secondary"
              value={t("travel.closing.others", {
                count: other.count,
                name: other.name,
              })}
            />
          ))}
        </View>
      </Card>
    );
  }

  function renderOthers(view: TripClosing) {
    const lines: React.ReactNode[] = [];

    if (view.bookingsLeftToPay && view.bookingsLeftToPay.count > 0) {
      const first = view.bookingsLeftToPay.first;

      lines.push(
        <Card key="bookings">
          <View style={styles.item}>
            <Text.Heading
              value={t("travel.closing.bookings", {
                count: view.bookingsLeftToPay.count,
              })}
            />
            {first ? (
              <Text.Body
                value={t("travel.closing.bookingsFirst", {
                  amount: formatAmount(
                    first.leftToPay,
                    vm.languageTag,
                    first.currency as CurrencyCode,
                  ),
                  title: first.title,
                })}
              />
            ) : null}
            <Button.Secondary
              label={t("travel.closing.seeBookings")}
              onPress={vm.onSeeBookings}
            />
          </View>
        </Card>,
      );
    }
    if (view.settlements?.pending) {
      const summary = view.settlements.summary;

      lines.push(
        <Card key="settlements">
          <View style={styles.item}>
            <Text.Heading value={t("travel.closing.settlements")} />
            {summary ? (
              <Text.Body
                value={t("travel.closing.settlementsOwe", {
                  amount: brl(summary.amount),
                  name: summary.debtorName,
                })}
              />
            ) : null}
            <Button.Secondary
              label={t("travel.closing.seeSettle")}
              onPress={vm.onSeeSettle}
            />
          </View>
        </Card>,
      );
    }
    for (const item of view.leftovers) {
      lines.push(
        <Card key={`leftover-${item.accountId}`}>
          <View style={styles.item}>
            <Text.Heading
              value={t("travel.closing.leftover", {
                amount: formatAmount(
                  item.amount,
                  vm.languageTag,
                  item.currency as CurrencyCode,
                ),
              })}
            />
            <Text.Body
              value={t("travel.closing.leftoverLine", {
                amount: formatAmount(
                  item.amount,
                  vm.languageTag,
                  item.currency as CurrencyCode,
                ),
                brl: brl(item.brl),
                name: item.name,
              })}
            />
            {!view.readOnly ? (
              <View style={styles.actions}>
                <Button.Secondary
                  label={t("travel.closing.exchangeBack")}
                  onPress={() => vm.onExchangeBack(item.accountId)}
                  testID={ids.exchangeBack(item.accountId)}
                />
                <Button.Ghost
                  label={t("travel.closing.keepLeftover")}
                  onPress={() => vm.onKeep(item.accountId, true)}
                  testID={ids.keepLeftover(item.accountId)}
                />
              </View>
            ) : null}
          </View>
        </Card>,
      );
    }
    if (view.unpaid.count > 0) {
      lines.push(
        <Card key="unpaid">
          <View style={styles.item}>
            <Text.Heading
              value={t("travel.closing.unpaid", { count: view.unpaid.count })}
            />
            {view.unpaid.first ? (
              <Text.Body
                value={t("travel.closing.unpaidFirst", {
                  amount: brl(view.unpaid.first.value),
                  description: view.unpaid.first.description,
                })}
              />
            ) : null}
            <Button.Secondary
              label={t("travel.closing.markPaid")}
              onPress={vm.onMarkPaid}
              testID={ids.markPaid}
            />
          </View>
        </Card>,
      );
    }

    return lines;
  }

  function renderPendingHeader(view: TripClosing) {
    if (view.pendingTotal === 0) {
      return (
        <Callout testID={ids.closedOn} tone="accent">
          <Text.BodyStrong value={t("travel.closing.allClosed")} />
          <Text.Caption
            tone="secondary"
            value={
              view.closedAt
                ? t("travel.closing.closedOn", {
                    date: shortDate(view.closedAt.slice(0, 10), vm.languageTag),
                  })
                : t("travel.closing.completeToClose")
            }
          />
        </Callout>
      );
    }

    return (
      <View style={styles.header}>
        <Text.Heading value={t("travel.closing.pending")} />
        <Badge
          label={t(pluralKey("travel.closing.left", view.pendingTotal), {
            count: view.pendingTotal,
          })}
          testID={ids.pendingChip}
          tone="warning"
        />
      </View>
    );
  }

  function renderSummary(view: TripClosing) {
    const { summary } = view;

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.closing.summary")} />
          {summary.totalBrl !== null ? (
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.closing.total")} />
              <Text.BodyStrong value={brl(summary.totalBrl)} />
            </View>
          ) : null}
          {summary.estimatesMayChange > 0 ? (
            <Text.Caption
              tone="warning"
              value={t("travel.closing.estimatesMayChange", {
                count: summary.estimatesMayChange,
              })}
            />
          ) : null}
          {summary.budget ? (
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.report.budget.title")} />
              <Text.BodyStrong
                value={`${brl(summary.budget.amount)} · ${Math.round(summary.budget.usedBp / PERCENT)}%`}
              />
            </View>
          ) : null}
          {summary.savingsGoal ? (
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.closing.savingsGoal")} />
              <Text.BodyStrong
                value={`${Math.round(summary.savingsGoal.reachedBp / PERCENT)}%`}
              />
            </View>
          ) : null}
          {summary.exchangeResult ? (
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.closing.exchangeResult")} />
              <Text.BodyStrong value={brl(summary.exchangeResult.brl)} />
            </View>
          ) : null}
          {summary.iofPaid > 0 ? (
            <View style={styles.summaryRow}>
              <Text.Body value={t("travel.closing.iofPaid")} />
              <Text.BodyStrong value={brl(summary.iofPaid)} />
            </View>
          ) : null}
          <Button.Ghost
            inline
            label={t("travel.closing.seeReport")}
            onPress={vm.onReport}
          />
          <Text.Caption tone="secondary" value={t("travel.closing.hint")} />
        </View>
      </Card>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.errorKey || !closing) {
      return (
        <ErrorState
          message={t("travel.closing.error")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.closing.retry")}
          testID={ids.error}
        />
      );
    }

    return (
      <>
        {closing.readOnly ? (
          <ReadOnlyNotice message={t("travel.closing.readOnly")} />
        ) : null}
        <View style={styles.columns}>
          <View style={styles.column}>
            {renderPendingHeader(closing)}
            {renderEstimated(closing)}
            {renderOthers(closing)}
          </View>
          <View style={styles.column}>{renderSummary(closing)}</View>
        </View>
        <ConfirmDialog
          cancelLabel={t("travel.closing.completeCancel")}
          closeLabel={t("travel.closing.completeCancel")}
          confirmLabel={t("travel.closing.complete")}
          loading={vm.isCompleting}
          message={t("travel.closing.completeConfirm", {
            count: closing.pendingTotal,
            list: listOfPending(closing),
          })}
          onCancel={vm.onCompleteCancel}
          onConfirm={vm.onCompleteConfirm}
          testID={ids.completeConfirm}
          title={t("travel.closing.complete")}
          visible={vm.confirming}
        />
      </>
    );
  }

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.screen}>
        <Button.Ghost
          icon="chevron-left"
          inline
          label={vm.trip?.name ?? t("travel.detail.back")}
          onPress={vm.onBack}
        />
        <View style={styles.header}>
          <View>
            <Text.Title
              value={t("travel.closing.title", { name: vm.trip?.name ?? "" })}
            />
            <Text.Caption
              tone="secondary"
              value={[
                vm.dateLine,
                vm.backDays > 0
                  ? t(pluralKey("travel.closing.backDays", vm.backDays), {
                      count: vm.backDays,
                    })
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </View>
          {vm.canComplete ? (
            <Button.Primary
              label={t("travel.closing.complete")}
              loading={vm.isCompleting}
              onPress={vm.onComplete}
              testID={ids.complete}
            />
          ) : null}
        </View>
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
