import { RefreshControl, ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  ErrorState,
  SegmentedControl,
  StatTile,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { FinancingHistoryItemEntity } from "@domain/entities/financial/FinancingEntity";
import { useTranslation } from "@presentation/i18n";
import UpcomingLine from "@screens/Financial/components/UpcomingLine";
import {
  dateText,
  formatMoney,
  formatRate,
  MODE_KEYS,
  monthText,
  shortMonthText,
} from "@screens/Financial/Financing/models/financingFormat";

import { FinancingDetailVM, SIMULATE_CHIPS } from "../hooks";
import useStyles from "../styles";
import detailTestIds from "../testIds";

// Spec 167 FR 30 and the "Detalhe" artboard: tiles, the projected schedule, the simulator and the payments made.
function Wide({ vm }: AdaptiveViewProps<FinancingDetailVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const tag = vm.languageTag;
  const financing = vm.financing;

  if (vm.isNotFound) {
    return (
      <ErrorState
        message={t("financial.financing.detail.notFound")}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
      />
    );
  }
  if (!financing || vm.isLoading) {
    return <Skeleton.ListItem testID="financing-detail-skeleton" />;
  }

  const month = monthText(vm.today.slice(0, 7), tag);
  const next = financing.next;
  const isFixed = financing.termKind === "FIXED_INSTALLMENT";
  const lastRow = vm.schedule[vm.schedule.length - 1];
  const rateText =
    financing.rateUnit === "MONTH"
      ? t("financial.financing.rate.summaryMonth", {
          rate: formatRate(financing.rateValue, tag),
        })
      : t("financial.financing.rate.summaryYear", {
          monthly: formatRate(financing.monthlyRate, tag),
          rate: formatRate(financing.rateValue, tag),
        });

  function historyTitle(item: FinancingHistoryItemEntity) {
    if (item.type === "INSTALLMENT") {
      return t("financial.financing.detail.installmentRow", {
        month: monthText(item.date.slice(0, 7), tag),
      });
    }
    if (item.type === "EXTRA_PAYMENT") {
      return t("financial.financing.detail.extraRow");
    }
    if (item.type === "BALANCE_ADJUSTMENT") {
      return t("financial.financing.detail.adjustRow");
    }

    if (item.type === "PAYMENT_CHANGE") {
      return t("financial.financing.history.paymentChange", {
        amount: formatMoney(item.installmentAmount ?? 0, tag),
      });
    }
    if (item.previous?.termKind === "FIXED_INSTALLMENT") {
      return t("financial.financing.history.backToSac", {
        count: item.installments ?? 0,
      });
    }

    return t("financial.financing.detail.termRow", {
      count: item.installments ?? 0,
    });
  }
  // Spec 171 FR 12: "antes R$ 3.000,00" or "antes 119 parcelas (SAC)".
  function previousText(item: FinancingHistoryItemEntity) {
    const previous = item.previous;

    if (!previous) {
      return "";
    }

    return previous.termKind === "FIXED_INSTALLMENT"
      ? formatMoney(previous.installmentAmount ?? 0, tag)
      : t("financial.financing.history.previousSac", {
          count: previous.installments ?? 0,
        });
  }
  function historyMeta(item: FinancingHistoryItemEntity) {
    const date = dateText(item.date, tag);

    if (item.type === "INSTALLMENT") {
      return item.interest === undefined
        ? date
        : t("financial.financing.detail.installmentMeta", {
            amortization: formatMoney(item.amortization ?? 0, tag),
            date,
            interest: formatMoney(item.interest, tag),
          }) +
            (item.extra
              ? t("financial.financing.detail.installmentExtra", {
                  extra: formatMoney(item.extra, tag),
                })
              : "");
    }
    if (item.type === "EXTRA_PAYMENT") {
      return t("financial.financing.detail.extraMeta", {
        date,
        mode: item.mode ? t(MODE_KEYS[item.mode]) : "",
      });
    }
    if (item.type === "BALANCE_ADJUSTMENT") {
      return t("financial.financing.detail.adjustMeta", { date });
    }

    if (item.previous) {
      return t("financial.financing.history.before", {
        date,
        previous: previousText(item),
      });
    }

    return t("financial.financing.detail.termMeta", { date });
  }
  function historyValue(item: FinancingHistoryItemEntity) {
    if (item.type === "BALANCE_ADJUSTMENT") {
      const difference = item.difference ?? 0;

      return `${difference < 0 ? "−" : "+"} ${formatMoney(Math.abs(difference), tag)}`;
    }

    return item.amount === undefined
      ? ""
      : `− ${formatMoney(item.amount, tag)}`;
  }

  return (
    <View style={styles.root} testID={detailTestIds.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={vm.onRefresh}
            refreshing={vm.isRefreshing}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text.Title value={financing.name} />
          <Text.Caption
            tone="secondary"
            value={t(
              isFixed
                ? "financial.financing.detail.subtitleFixed"
                : "financial.financing.detail.subtitle",
              {
                account: vm.accountName,
                category: vm.categoryName,
                day: financing.paymentDay,
                rate: rateText,
              },
            )}
          />
        </View>
        <View style={styles.actions}>
          {!vm.isDone ? (
            <>
              <Button.Primary
                label={t("financial.financing.action.amortize")}
                onPress={() => vm.onOpenAction("amortize")}
                testID={detailTestIds.action("amortize")}
              />
              <Button.Secondary
                label={t("financial.financing.action.adjust")}
                onPress={() => vm.onOpenAction("adjust")}
                testID={detailTestIds.action("adjust")}
              />
              <Button.Secondary
                label={t("financial.financing.action.term")}
                onPress={() => vm.onOpenAction("term")}
                testID={detailTestIds.action("term")}
              />
            </>
          ) : null}
          <Button.Secondary
            label={t("financial.financing.action.edit")}
            onPress={vm.onEdit}
            testID={detailTestIds.action("edit")}
          />
          {financing.status === "ARCHIVED" ? (
            <Button.Ghost
              label={t("financial.financing.action.unarchive")}
              onPress={vm.onUnarchive}
            />
          ) : (
            <Button.Ghost
              label={t("financial.financing.action.archive")}
              onPress={vm.onArchive}
            />
          )}
          <Button.Ghost
            label={t("financial.financing.action.delete")}
            onPress={vm.onDelete}
            testID={detailTestIds.more}
            tone="expense"
          />
        </View>
        {financing.belowMinimum ? (
          <Callout testID={detailTestIds.belowMinimum} tone="expense">
            <Text.Caption
              tone="expense"
              value={t("financial.financing.belowMinimum", {
                amount: formatMoney(
                  (financing.minimumInstallment ?? 1) - 1,
                  tag,
                ),
              })}
            />
          </Callout>
        ) : null}
        {vm.errorMessageKey ? (
          <Callout tone="expense">
            <Text.Caption tone="expense" value={t(vm.errorMessageKey)} />
          </Callout>
        ) : null}
        <View style={styles.tiles} testID={detailTestIds.tiles}>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t("financial.financing.detail.originalAndPercent", {
                  percent: Math.round(financing.percentPaidBp / 100),
                  principal: formatMoney(financing.principal, tag),
                }),
              }}
              label={t("financial.financing.balance")}
              value={formatMoney(financing.balance, tag)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={
                next
                  ? {
                      text: t("financial.financing.detail.split", {
                        amortization: formatMoney(next.amortization, tag),
                        fees: formatMoney(next.fees, tag),
                        interest: formatMoney(next.interest, tag),
                      }),
                    }
                  : undefined
              }
              label={t(
                isFixed
                  ? "financial.financing.detail.fixedTile"
                  : "financial.financing.nextInstallment",
                { month: next ? monthText(next.month, tag) : month },
              )}
              value={formatMoney(next?.installment ?? 0, tag)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={
                financing.lastMonth
                  ? {
                      text:
                        isFixed && lastRow
                          ? t("financial.financing.detail.lastInFixed", {
                              amount: formatMoney(lastRow.installment, tag),
                              month: shortMonthText(financing.lastMonth, tag),
                            })
                          : t("financial.financing.detail.lastIn", {
                              month: shortMonthText(financing.lastMonth, tag),
                            }),
                    }
                  : undefined
              }
              label={t("financial.financing.detail.remainingTitle")}
              value={String(financing.remainingInstallments)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t("financial.financing.detail.ifOnlyInstallments"),
              }}
              label={t("financial.financing.detail.interestToEnd")}
              value={formatMoney(financing.interestToPay, tag)}
            />
          </View>
        </View>
        {vm.upcomingLine.line ? (
          <UpcomingLine
            line={vm.upcomingLine.line}
            onPress={vm.upcomingLine.onOpen}
            source="FINANCING"
            testID={`financial.inbox.originCard.upcomingLine.${financing.id}`}
          />
        ) : null}
        {financing.overpaid > 0 ? (
          <Callout tone="accent">
            <Text.Caption
              tone="accent"
              value={t("financial.financing.detail.overpaid", {
                amount: formatMoney(financing.overpaid, tag),
              })}
            />
          </Callout>
        ) : null}
        <View style={styles.columns}>
          <View style={styles.main}>
            <Card testID={detailTestIds.schedule}>
              <Text.Heading
                value={t("financial.financing.detail.scheduleTitle")}
              />
              <View style={styles.scheduleHead}>
                {(
                  [
                    "month",
                    "installment",
                    "amortization",
                    "interest",
                    "fees",
                    "balance",
                  ] as const
                ).map((column) => (
                  <View key={column} style={styles.scheduleCell}>
                    <Text.Caption
                      tone="secondary"
                      value={t(`financial.financing.detail.col.${column}`)}
                    />
                  </View>
                ))}
              </View>
              {vm.scheduleRows.map((row) => (
                <View key={row.month} style={styles.scheduleRow}>
                  <View style={styles.scheduleCell}>
                    <Text.BodyStrong value={shortMonthText(row.month, tag)} />
                  </View>
                  <View style={styles.scheduleCell}>
                    <Text.BodyStrong
                      value={formatMoney(row.installment, tag)}
                    />
                  </View>
                  <View style={styles.scheduleCell}>
                    <Text.Caption value={formatMoney(row.amortization, tag)} />
                  </View>
                  <View style={styles.scheduleCell}>
                    <Text.Caption value={formatMoney(row.interest, tag)} />
                  </View>
                  <View style={styles.scheduleCell}>
                    <Text.Caption value={formatMoney(row.fees, tag)} />
                  </View>
                  <View style={styles.scheduleCell}>
                    <Text.Caption value={formatMoney(row.balanceAfter, tag)} />
                  </View>
                </View>
              ))}
              {vm.schedule.length > vm.scheduleRows.length || vm.showAll ? (
                <Button.Ghost
                  inline
                  label={
                    vm.showAll
                      ? t("financial.financing.detail.showLess")
                      : t("financial.financing.detail.seeAll", {
                          count: vm.schedule.length,
                        })
                  }
                  onPress={vm.onToggleSchedule}
                  testID={detailTestIds.scheduleToggle}
                />
              ) : null}
              <Text.Caption
                tone="secondary"
                value={t(
                  isFixed
                    ? "financial.financing.detail.scheduleNoteFixed"
                    : "financial.financing.detail.scheduleNote",
                )}
              />
            </Card>
          </View>
          <View style={styles.side}>
            {!vm.isDone ? (
              <Card>
                <Text.Heading value={t("financial.financing.simulate.title")} />
                <View style={styles.chips}>
                  {SIMULATE_CHIPS.map((amount) => (
                    <Button.Secondary
                      key={amount}
                      label={formatMoney(amount, tag).replace(/,00$/, "")}
                      onPress={() => vm.onSimAmount(amount)}
                      size="md"
                      testID={detailTestIds.simulateChip(amount / 100)}
                    />
                  ))}
                </View>
                <SegmentedControl
                  accessibilityLabel={t("financial.financing.simulate.title")}
                  onChange={(value) =>
                    vm.onSimMode(
                      value === "term" ? "REDUCE_TERM" : "REDUCE_INSTALLMENT",
                    )
                  }
                  options={[
                    {
                      label: t(
                        isFixed
                          ? "financial.financing.mode.reduceInstallmentNew"
                          : "financial.financing.mode.reduceInstallment",
                      ),
                      testID: detailTestIds.simulateMode("inst"),
                      value: "inst",
                    },
                    {
                      label: t(
                        isFixed
                          ? "financial.financing.mode.reduceTermKeep"
                          : "financial.financing.mode.reduceTerm",
                      ),
                      testID: detailTestIds.simulateMode("term"),
                      value: "term",
                    },
                  ]}
                  value={vm.mode === "REDUCE_TERM" ? "term" : "inst"}
                />
                {vm.simulation ? (
                  <>
                    <View style={styles.sim}>
                      <View style={styles.simCell}>
                        <Text.Caption
                          tone="secondary"
                          value={t("financial.financing.simulate.next")}
                        />
                        <Text.Heading
                          value={formatMoney(
                            isFixed &&
                              vm.mode === "REDUCE_INSTALLMENT" &&
                              vm.simulation.installmentAmount
                              ? vm.simulation.installmentAmount
                              : vm.simulation.nextInstallment,
                            tag,
                          )}
                        />
                        <Text.Caption
                          tone="secondary"
                          value={t("financial.financing.simulate.today", {
                            value: formatMoney(next?.installment ?? 0, tag),
                          })}
                        />
                      </View>
                      <View style={styles.simCell}>
                        <Text.Caption
                          tone="secondary"
                          value={t("financial.financing.simulate.remaining")}
                        />
                        <Text.Heading
                          value={String(vm.simulation.installments)}
                        />
                        <Text.Caption
                          tone="secondary"
                          value={t("financial.financing.simulate.ends", {
                            month: vm.simulation.lastMonth
                              ? shortMonthText(vm.simulation.lastMonth, tag)
                              : "",
                          })}
                        />
                      </View>
                    </View>
                    <Callout tone="accent">
                      <Text.BodyStrong
                        tone="accent"
                        value={t("financial.financing.interestSaved", {
                          amount: formatMoney(vm.simulation.interestSaved, tag),
                        })}
                      />
                    </Callout>
                  </>
                ) : null}
                <Button.Ghost
                  inline
                  label={t("financial.financing.simulate.amortizeThis")}
                  onPress={vm.onAmortizeThis}
                />
              </Card>
            ) : null}
            <Card testID={detailTestIds.history}>
              <Text.Heading
                value={t("financial.financing.detail.paymentsTitle")}
              />
              {vm.history.length === 0 ? (
                <Text.Caption
                  tone="secondary"
                  value={t("financial.financing.detail.paymentsEmpty")}
                />
              ) : (
                vm.history.map((item) => (
                  <View
                    key={`${item.type}-${item.id}`}
                    style={styles.historyRow}
                  >
                    <View style={styles.historyText}>
                      <Text.BodyStrong value={historyTitle(item)} />
                      <Text.Caption
                        tone="secondary"
                        value={historyMeta(item)}
                      />
                    </View>
                    <View>
                      <Text.BodyStrong
                        tone={
                          item.type === "BALANCE_ADJUSTMENT" ||
                          item.type === "PAYMENT_CHANGE" ||
                          item.type === "TERM_CHANGE"
                            ? "primary"
                            : "expense"
                        }
                        value={historyValue(item)}
                      />
                      {item.transactionId ? (
                        <Button.Ghost
                          inline
                          label={t("financial.financing.detail.unlink")}
                          onPress={() =>
                            vm.onUnlink(item.transactionId as string)
                          }
                          testID={detailTestIds.unlink(item.id)}
                        />
                      ) : null}
                      {item.type === "BALANCE_ADJUSTMENT" ||
                      item.type === "PAYMENT_CHANGE" ||
                      item.type === "TERM_CHANGE" ? (
                        <Button.Ghost
                          inline
                          label={t("financial.financing.detail.undo")}
                          onPress={() => vm.onUndo(item.id)}
                          testID={detailTestIds.undo(item.id)}
                        />
                      ) : null}
                    </View>
                  </View>
                ))
              )}
              {vm.nextCursor ? (
                <Button.Ghost
                  inline
                  label={t("financial.financing.detail.loadMore")}
                  loading={vm.isLoadingMore}
                  onPress={vm.onLoadMore}
                  testID={detailTestIds.historyMore}
                />
              ) : null}
            </Card>
          </View>
        </View>
        {financing.status === "ARCHIVED" ? (
          <Badge label={t("financial.financing.tabs.paid")} tone="neutral" />
        ) : null}
      </ScrollView>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("financial.financing.action.delete")}
        message={t("financial.financing.detail.deleteMessage")}
        onCancel={vm.onCloseDelete}
        onConfirm={vm.onConfirmDelete}
        testID={detailTestIds.confirmDelete}
        title={t("financial.financing.detail.deleteTitle")}
        visible={vm.isDeleteOpen}
      />
    </View>
  );
}

export default Wide;
