import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Card,
  Chip,
  ErrorState,
  Screen,
  SegmentedControl,
  Text,
  Toast,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import {
  SplitGroup,
  SplitItem,
} from "@domain/entities/travel/TripSplitEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import {
  actionOf,
  chipKind,
  groupName,
  netTone,
  owesVerbKey,
} from "@screens/Travel/models/splitModel";
import travelTestIds from "@screens/Travel/testIds";

import { SplitFilter, SplitVM } from "../hooks";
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
                    <Text.Title
                      testID={ids.groupNet(group.key)}
                      tone={tone === "receive" ? "income" : "warning"}
                      value={`${group.net > 0 ? "+ " : ""}${money(group.net)}`}
                    />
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
          onChange={(value) => vm.onTab(value as "balances" | "expenses")}
          options={[
            { label: t("travel.split.balances"), value: "balances" },
            { label: t("travel.split.expenses"), value: "expenses" },
          ]}
          testID={ids.tab(vm.tab)}
          value={vm.tab}
        />
        {vm.tab === "balances" ? renderBalances() : renderExpenses()}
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
      <Toast
        message={t("travel.split.unavailable")}
        onHide={() => undefined}
        visible={vm.actionFailed}
      />
    </>
  );
}

export default Wide;
