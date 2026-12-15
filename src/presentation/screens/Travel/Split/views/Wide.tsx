import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  ErrorState,
  IconButton,
  Screen,
  SegmentedControl,
  Text,
  Toast,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { TripSettlement } from "@domain/entities/travel/TripSettlementEntities";
import {
  SplitGroup,
  SplitItem,
} from "@domain/entities/travel/TripSplitEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import {
  chipsOf,
  isSmallDebt,
  labelOfKey,
} from "@screens/Travel/models/settlementModel";
import {
  actionOf,
  chipKind,
  groupName,
  netTone,
  owesVerbKey,
} from "@screens/Travel/models/splitModel";
import travelTestIds from "@screens/Travel/testIds";

import { SplitFilter, SplitTab, SplitVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.split;
const FILTERS: SplitFilter[] = ["all", "undecided", "shared", "ours", "guest"];

// Spec 159 FR 23 ("Web · Tela Divisão (Saldos / Gastos)", "Celular · Seção Divisão"): the tabs Balances / Expenses, the
// group cards with the totals footer, and the expenses list with its filters and the bulk actions.
function Wide({ vm }: AdaptiveViewProps<SplitVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();
  function money(cents: number): string {
    return formatAmount(cents, localeTag, "BRL");
  }
  function nameOf(travelerId: string): string {
    return (
      vm.trip?.travelers.find((traveler) => traveler.id === travelerId)?.name ??
      ""
    );
  }
  function labelOf(group: SplitGroup): string {
    return groupName(group, nameOf, t("travel.split.household"));
  }

  function filterLabel(filter: SplitFilter): string {
    return filter === "undecided"
      ? t("travel.split.filter.undecided", { count: vm.counts?.undecided ?? 0 })
      : t(`travel.split.filter.${filter}`);
  }
  function chipLabel(item: SplitItem): string {
    switch (chipKind(item)) {
      case "guest":
        return t("travel.split.item.paidBy", {
          name: nameOf(item.paidByTravelerId ?? ""),
        });
      case "ours":
        return t("travel.split.state.ours");
      case "shared":
        return t("travel.split.state.shared", { count: item.people.length });
      default:
        return t("travel.split.state.undecided");
    }
  }
  function chipTone(item: SplitItem) {
    switch (chipKind(item)) {
      case "guest":
        return "income" as const;
      case "ours":
        return "neutral" as const;
      case "shared":
        return "accent" as const;
      default:
        return "warning" as const;
    }
  }

  function renderBalances() {
    const split = vm.split;

    if (!split) {
      return null;
    }

    return (
      <>
        <View style={styles.groups}>
          {split.groups.map((group) => {
            const tone = netTone(group.net);
            const name = labelOf(group);

            return (
              <View key={group.key} style={styles.group}>
                <Card testID={ids.group(group.key)}>
                  <View style={styles.groupBody}>
                    <View style={styles.groupHeader}>
                      <View style={styles.body}>
                        <Text.Heading value={name} />
                      </View>
                      {tone === "zero" ? null : (
                        <Badge
                          label={
                            tone === "receive"
                              ? t("travel.split.net.receive")
                              : t(`travel.split.${owesVerbKey(group)}`)
                          }
                          tone={tone === "receive" ? "income" : "warning"}
                        />
                      )}
                    </View>
                    {group.settled ? (
                      <Text.BodyStrong
                        testID={travelTestIds.settle.groupSettled(group.key)}
                        tone="income"
                        value={t("travel.settle.settled")}
                      />
                    ) : (
                      <Text.Title
                        testID={ids.groupNet(group.key)}
                        tone={tone === "receive" ? "income" : "warning"}
                        value={`${group.net > 0 ? "+ " : ""}${money(group.net)}`}
                      />
                    )}
                    {group.received > 0 || group.paidOut > 0 ? (
                      <Text.Caption
                        tone="secondary"
                        value={t("travel.settle.groupLine", {
                          received: money(group.received),
                          split: `${group.splitNet > 0 ? "+ " : ""}${money(group.splitNet)}`,
                        })}
                      />
                    ) : null}
                    {vm.canWrite && tone === "owe" && isSmallDebt(group) ? (
                      <Button.Ghost
                        inline
                        label={t("travel.settle.waive", {
                          amount: money(-group.net),
                        })}
                        onPress={async () => vm.onWaive(group.key)}
                        testID={travelTestIds.settle.groupWaive(group.key)}
                      />
                    ) : null}
                    <View style={styles.line}>
                      <Text.Caption
                        tone="secondary"
                        value={t("travel.split.paid")}
                      />
                      <Text.Caption value={money(group.paid)} />
                    </View>
                    <View style={styles.line}>
                      <Text.Caption
                        tone="secondary"
                        value={t("travel.split.groupShare")}
                      />
                      <Text.Caption value={money(group.share)} />
                    </View>
                    {group.travelerIds.length > 1
                      ? split.people
                          .filter((person) =>
                            group.travelerIds.includes(person.travelerId),
                          )
                          .map((person) => (
                            <View key={person.travelerId} style={styles.line}>
                              <Text.Caption value={nameOf(person.travelerId)} />
                              <Text.Caption
                                tone="secondary"
                                value={money(person.share)}
                              />
                            </View>
                          ))
                      : null}
                  </View>
                </Card>
              </View>
            );
          })}
        </View>
        {split.totals ? (
          <Card>
            <View style={styles.footer}>
              <Text.Caption
                value={`${t("travel.split.footer.divided")} ${money(split.totals.divided)}`}
              />
              <Text.Caption
                value={`${t("travel.split.footer.paidByOthers")} ${money(split.totals.paidByOthers)}`}
              />
              <Text.Caption
                value={`${t("travel.split.footer.householdCost")} ${money(split.totals.householdCost)}`}
              />
              <Text.Caption
                tone="secondary"
                value={t("travel.split.footer.estimated", {
                  count: split.totals.estimatedCount,
                })}
              />
            </View>
          </Card>
        ) : null}
      </>
    );
  }

  function chipText(settlement: TripSettlement, chip: string): string {
    switch (chip) {
      case "finance":
        return t("travel.settle.chip.finance", {
          account: settlement.transaction?.accountName ?? "",
        });
      case "internal":
        return t("travel.settle.internal");
      case "linked":
        return t("travel.settle.chip.linked");
      case "waived":
        return t("travel.settle.waived");
      default:
        return t("travel.settle.chip.tripOnly");
    }
  }
  function settlementTitle(settlement: TripSettlement): string {
    const groups = vm.split?.groups ?? [];
    const household = t("travel.split.household");

    return `${labelOfKey(settlement.from, groups, nameOf, household)} → ${labelOfKey(settlement.to, groups, nameOf, household)}`;
  }

  function renderSettlements() {
    const split = vm.split;
    const summary = split?.settlement;
    const suggestion = summary?.suggestion ?? [];
    const groups = split?.groups ?? [];
    const household = t("travel.split.household");

    return (
      <>
        {summary?.allSettled ? (
          <Badge
            label={t("travel.settle.allSettled")}
            testID={travelTestIds.settle.allSettled}
            tone="income"
          />
        ) : null}
        {suggestion.length > 0 ? (
          <Card testID={travelTestIds.settle.suggestion}>
            <View style={styles.rows}>
              <Text.BodyStrong
                value={t("travel.settle.suggestionCount", {
                  count: suggestion.length,
                })}
              />
              {suggestion.map((item, index) => (
                <View key={`${item.from}:${item.to}`} style={styles.row}>
                  <View style={styles.body}>
                    <Text.Body
                      value={`${labelOfKey(item.from, groups, nameOf, household)} → ${labelOfKey(item.to, groups, nameOf, household)}`}
                    />
                  </View>
                  <Text.BodyStrong value={money(item.amount)} />
                  {vm.canWrite ? (
                    <Button.Ghost
                      inline
                      label={t("travel.settle.record")}
                      onPress={() => vm.onRecord(item)}
                      testID={travelTestIds.settle.suggestionRecord(index)}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          </Card>
        ) : null}
        <View style={styles.settleColumns}>
          <View style={styles.settleMain}>
            <Text.Heading value={t("travel.settle.recorded")} />
            {vm.settlements.length === 0 ? (
              <Text.Body
                tone="secondary"
                value={t("travel.settle.noSettlements")}
              />
            ) : (
              <Card>
                <View style={styles.rows}>
                  {vm.settlements.map((settlement, index) => (
                    <View
                      key={settlement.id}
                      style={styles.row}
                      testID={travelTestIds.settle.item(index)}
                    >
                      <View style={styles.body}>
                        <Text.BodyStrong
                          strikethrough={settlement.kind === "WAIVED"}
                          value={settlementTitle(settlement)}
                        />
                        <View style={styles.row}>
                          <Text.Caption
                            tone="secondary"
                            value={
                              settlement.currency === "BRL"
                                ? settlement.date
                                : `${settlement.date} · ≈ ${money(settlement.amountBrl)}`
                            }
                          />
                          {chipsOf(settlement).map((chip) => (
                            <Badge
                              key={chip}
                              label={chipText(settlement, chip)}
                              tone={chip === "waived" ? "warning" : "neutral"}
                            />
                          ))}
                        </View>
                      </View>
                      <Text.BodyStrong
                        tone="income"
                        value={formatAmount(
                          settlement.amount,
                          localeTag,
                          settlement.currency as never,
                        )}
                      />
                      {vm.canWrite && settlement.canEdit ? (
                        <ActionMenu
                          anchor={
                            <IconButton
                              accessibilityLabel={t("travel.settle.menu")}
                              name="dots-vertical"
                              onPress={() => vm.onRowMenu(settlement.id)}
                              testID={travelTestIds.settle.itemMenu(index)}
                            />
                          }
                          closeLabel={t("common.actions.close")}
                          items={[
                            {
                              key: "edit",
                              label: t("travel.split.item.edit"),
                              onPress: () => vm.onEditSettlement(settlement),
                              testID: `${travelTestIds.settle.itemMenu(index)}.edit`,
                            },
                            {
                              destructive: true,
                              key: "delete",
                              label: t("travel.settle.delete.confirm"),
                              onPress: () => vm.onDeleteRequest(settlement),
                              testID: `${travelTestIds.settle.itemMenu(index)}.delete`,
                            },
                          ]}
                          onClose={() => vm.onRowMenu(undefined)}
                          title={settlementTitle(settlement)}
                          visible={vm.rowMenu === settlement.id}
                        />
                      ) : null}
                    </View>
                  ))}
                </View>
              </Card>
            )}
            {vm.hasMoreSettlements ? (
              <Button.Secondary
                label={t("travel.settle.loadMore")}
                onPress={vm.onLoadMoreSettlements}
              />
            ) : null}
          </View>
          <View style={styles.settleSide}>
            <Card>
              <View style={styles.rows}>
                <Text.Heading value={t("travel.settle.balancesNow")} />
                {groups.map((group) => (
                  <View key={group.key} style={styles.line}>
                    <Text.Caption value={labelOf(group)} />
                    <Text.Caption
                      tone={group.net >= 0 ? "income" : "warning"}
                      value={
                        group.settled
                          ? t("travel.settle.settled")
                          : `${group.net > 0 ? "+ " : ""}${money(group.net)}`
                      }
                    />
                  </View>
                ))}
                {summary ? (
                  <>
                    <Text.Caption
                      tone="secondary"
                      value={t("travel.settle.receivedPaid", {
                        paid: money(summary.paid),
                        received: money(summary.received),
                      })}
                    />
                    <Text.Caption
                      tone="secondary"
                      value={t("travel.settle.leftToSettle", {
                        amount: money(summary.leftToSettle),
                      })}
                    />
                  </>
                ) : null}
              </View>
            </Card>
          </View>
        </View>
      </>
    );
  }

  function renderExpenses() {
    return (
      <>
        <View style={styles.row}>
          {FILTERS.map((filter) => (
            <Chip
              key={filter}
              label={filterLabel(filter)}
              onPress={() => vm.onFilter(filter)}
              selected={vm.filter === filter}
              testID={ids.filter(filter)}
            />
          ))}
        </View>
        {vm.canWrite && vm.filter === "undecided" && vm.items.length > 0 ? (
          <View style={styles.actions}>
            <Button.Primary
              label={t("travel.split.bulk.equalAll", {
                count: vm.counts?.undecided ?? vm.items.length,
              })}
              onPress={async () => vm.onBulk("EQUAL_ALL")}
              testID={ids.bulk("equalAll")}
            />
            <Button.Secondary
              label={t("travel.split.bulk.ours")}
              onPress={async () => vm.onBulk("OURS")}
              testID={ids.bulk("ours")}
            />
          </View>
        ) : null}
        {vm.filter !== "undecided" && vm.filter !== "all" ? null : null}
        <Card>
          <View style={styles.rows}>
            {vm.items.map((item, index) => (
              <View
                key={`${item.target.kind}:${item.target.id}`}
                style={styles.row}
              >
                <View style={styles.body}>
                  <Text.BodyStrong value={item.description} />
                  <Text.Caption
                    tone="secondary"
                    value={[
                      item.date,
                      item.estimated
                        ? t("travel.split.item.estimated")
                        : undefined,
                      item.projected
                        ? t("travel.split.item.projected")
                        : undefined,
                      item.parts
                        ? t("travel.split.item.parts", item.parts)
                        : undefined,
                      item.amountsAdjusted
                        ? t("travel.split.amountsAdjusted")
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                </View>
                <Badge label={chipLabel(item)} tone={chipTone(item)} />
                {item.state === "SHARED" ? (
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.split.ourShare", {
                      amount: money(item.ourShare),
                    })}
                  />
                ) : null}
                <Text.BodyStrong value={money(item.amountBrl)} />
                {vm.canWrite ? (
                  <Button.Ghost
                    inline
                    label={
                      actionOf(item) === "split"
                        ? t("travel.split.item.split")
                        : t("travel.split.item.edit")
                    }
                    onPress={() => vm.onItem(item)}
                    testID={ids.itemAction(index)}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </Card>
        {vm.hasMore ? (
          <Button.Secondary
            label={t("travel.split.expenses")}
            onPress={vm.onLoadMore}
          />
        ) : null}
      </>
    );
  }

  function deleteMessage(): string {
    const pending = vm.pendingDelete;

    if (!pending) {
      return "";
    }
    if (pending.financeMode === "CREATE") {
      return t("travel.settle.delete.create", {
        account: pending.transaction?.accountName ?? "",
        amount: formatAmount(
          pending.amount,
          localeTag,
          pending.currency as never,
        ),
      });
    }

    return pending.financeMode === "LINK"
      ? t("travel.settle.delete.link")
      : t("travel.settle.delete.none");
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.split.back")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <>
        <SegmentedControl
          accessibilityLabel={t("travel.split.title")}
          onChange={(value) => vm.onTab(value as SplitTab)}
          options={[
            { label: t("travel.split.balances"), value: "balances" },
            { label: t("travel.split.expenses"), value: "expenses" },
            { label: t("travel.settle.title"), value: "settlements" },
          ]}
          testID={ids.tab(vm.tab)}
          value={vm.tab}
        />
        {vm.tab === "balances" ? renderBalances() : null}
        {vm.tab === "expenses" ? renderExpenses() : null}
        {vm.tab === "settlements" ? renderSettlements() : null}
      </>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              vm.canWrite ? (
                <View style={styles.actions}>
                  <Button.Primary
                    label={t("travel.settle.record")}
                    onPress={() => vm.onRecord()}
                    testID={travelTestIds.settle.record}
                  />
                  <Button.Secondary
                    label={t("travel.split.guest.new")}
                    onPress={vm.onAddGuestExpense}
                    testID={ids.guestAdd}
                  />
                  <Button.Secondary
                    label={t("travel.split.setup.title")}
                    onPress={vm.onSetup}
                  />
                </View>
              ) : undefined
            }
            section="trips"
            subtitle={vm.trip?.name}
            title={t("travel.split.title")}
          />
          <Button.Ghost
            inline
            label={t("travel.split.back")}
            onPress={vm.onBack}
            testID={ids.back}
          />
          {renderBody()}
        </View>
      </Screen>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.settle.delete.confirm")}
        message={deleteMessage()}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={travelTestIds.settle.deleteConfirm}
        title={t("travel.settle.delete.title")}
        visible={!!vm.pendingDelete}
      />
      <Toast
        message={t("travel.split.unavailable")}
        onHide={() => undefined}
        visible={vm.actionFailed}
      />
    </>
  );
}

export default Wide;
