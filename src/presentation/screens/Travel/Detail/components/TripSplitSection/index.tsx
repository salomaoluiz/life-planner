import { View } from "react-native";

import { Avatar, Badge, Button, Callout, Card, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { labelOfKey } from "@screens/Travel/models/settlementModel";
import {
  groupName,
  netTone,
  owesVerbKey,
} from "@screens/Travel/models/splitModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";
import useTripSplitSectionViewModel from "./useTripSplitSectionViewModel";

const ids = travelTestIds.split;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 159 FR 22: the balance of every group (green "to receive", amber "owes", always with the word), the expenses
// without a split and the shortcuts. Read only for an archived family or a cancelled trip.
function TripSplitSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();
  const vm = useTripSplitSectionViewModel(trip, canWrite);
  function nameOf(travelerId: string): string {
    return (
      trip.travelers.find((traveler) => traveler.id === travelerId)?.name ?? ""
    );
  }
  function money(cents: number): string {
    return formatAmount(cents, localeTag, "BRL");
  }

  if (vm.mode === "hidden") {
    return null;
  }
  if (vm.isLoading) {
    return <Skeleton.Card />;
  }
  if (vm.mode === "off") {
    return (
      <Card testID={ids.section}>
        <View style={styles.section}>
          <Text.Heading value={t("travel.split.prompt.title")} />
          <Text.Body
            tone="secondary"
            value={t("travel.split.prompt.body", {
              names: vm.guestNames.join(", "),
            })}
          />
          {vm.canWrite ? (
            <View style={styles.actions}>
              <Button.Primary
                label={t("travel.split.prompt.enable")}
                onPress={vm.onSetup}
                testID={ids.enable}
              />
            </View>
          ) : null}
        </View>
      </Card>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.split.title")} />
            {vm.totals && vm.settlement && vm.settlement.count > 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.settle.summary", {
                  divided: money(vm.totals.divided),
                  left: money(vm.settlement.leftToSettle),
                  paid: money(vm.settlement.received + vm.settlement.paid),
                })}
              />
            ) : null}
            {vm.totals && !(vm.settlement && vm.settlement.count > 0) ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.split.summary", {
                  amount: money(vm.totals.divided),
                  count:
                    (vm.counts?.shared ?? 0) + (vm.counts?.guestExpenses ?? 0),
                  rule:
                    vm.ruleKey === "none"
                      ? t("travel.split.setup.rule.none")
                      : t("travel.split.setup.rule.equalAll"),
                })}
              />
            ) : null}
          </View>
          <Button.Primary
            label={t("travel.split.open")}
            onPress={vm.onOpen}
            testID={ids.open}
          />
        </View>
        {vm.settlement?.allSettled ? (
          <Badge
            label={t("travel.settle.allSettled")}
            testID={travelTestIds.settle.allSettled}
            tone="income"
          />
        ) : null}
        {vm.allZero && !vm.settlement?.allSettled ? (
          <Text.BodyStrong value={t("travel.split.allZero")} />
        ) : null}
        <View style={styles.cards}>
          {vm.cards.map(({ group, people }) => {
            const tone = netTone(group.net);
            const name = groupName(
              group,
              (travelerId) =>
                trip.travelers.find((traveler) => traveler.id === travelerId)
                  ?.name ?? "",
              t("travel.split.household"),
            );
            const word =
              tone === "receive"
                ? t("travel.split.net.receive")
                : t(`travel.split.${owesVerbKey(group)}`);

            return (
              <Card key={group.key} testID={ids.group(group.key)}>
                <View style={styles.card}>
                  <Avatar name={name} />
                  <View style={styles.body}>
                    <Text.BodyStrong value={name} />
                    <Text.Caption
                      tone="secondary"
                      value={
                        group.received > 0 || group.paidOut > 0
                          ? t("travel.settle.groupLine", {
                              received: money(group.received),
                              split: `${group.splitNet > 0 ? "+ " : ""}${money(group.splitNet)}`,
                            })
                          : `${people.join(", ")} · ${t("travel.split.paid")} ${money(group.paid)} · ${money(group.share)}`
                      }
                    />
                  </View>
                  <View style={styles.net}>
                    {group.settled ? (
                      <Text.Heading
                        testID={travelTestIds.settle.groupSettled(group.key)}
                        tone="income"
                        value={t("travel.settle.settled")}
                      />
                    ) : (
                      <Text.Heading
                        testID={ids.groupNet(group.key)}
                        tone={tone === "receive" ? "income" : "warning"}
                        value={`${group.net > 0 ? "+" : ""}${money(group.net)}`}
                      />
                    )}
                    {tone === "zero" ? null : (
                      <Text.Caption tone="secondary" value={word} />
                    )}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
        {vm.settlement && vm.settlement.suggestion.length > 0 ? (
          <Card testID={travelTestIds.settle.suggestion}>
            <View style={styles.section}>
              <Text.Heading value={t("travel.settle.suggestion")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.settle.suggestionHelp")}
              />
              {vm.settlement.suggestion.map((item, index) => (
                <View key={`${item.from}:${item.to}`} style={styles.card}>
                  <View style={styles.body}>
                    <Text.BodyStrong
                      value={`${labelOfKey(item.from, vm.groups, nameOf, t("travel.split.household"))} → ${labelOfKey(item.to, vm.groups, nameOf, t("travel.split.household"))}`}
                    />
                  </View>
                  <Text.BodyStrong value={money(item.amount)} />
                  {vm.canWrite ? (
                    <Button.Secondary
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
        {vm.settlement?.last ? (
          <Text.Caption
            tone="secondary"
            value={`${t("travel.settle.last")}: ${labelOfKey(vm.settlement.last.from, vm.groups, nameOf, t("travel.split.household"))} → ${labelOfKey(vm.settlement.last.to, vm.groups, nameOf, t("travel.split.household"))} · ${vm.settlement.last.date} · ${money(vm.settlement.last.amountBrl)}`}
          />
        ) : null}
        {(vm.counts?.undecided ?? 0) > 0 ? (
          <Callout testID={ids.review} tone="warning">
            <Text.BodyStrong
              value={t("travel.split.review", { count: vm.counts?.undecided })}
            />
            <Button.Ghost
              inline
              label={t("travel.split.item.edit")}
              onPress={vm.onOpen}
            />
          </Callout>
        ) : null}
        <View style={styles.actions}>
          {vm.canWrite ? (
            <Button.Primary
              label={`+ ${t("travel.settle.record")}`}
              onPress={() => vm.onRecord()}
              testID={travelTestIds.settle.record}
            />
          ) : null}
          <Button.Secondary
            label={t("travel.settle.open", {
              count: vm.settlement?.count ?? 0,
            })}
            onPress={vm.onOpenSettlements}
          />
        </View>
        {vm.canWrite ? (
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
        ) : null}
      </View>
    </Card>
  );
}

export default TripSplitSection;
