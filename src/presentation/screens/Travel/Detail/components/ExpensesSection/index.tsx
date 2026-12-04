import { useState } from "react";
import { View } from "react-native";

import {
  AmountText,
  BottomSheet,
  Button,
  Card,
  ChipGroup,
  EmptyState,
  ErrorState,
  IconButton,
  IconTile,
  ListItem,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { Trip } from "@domain/entities/travel/TripEntities";
import { TripUnlinkScope } from "@domain/entities/travel/TripExpenseEntities";
import { useTranslation } from "@presentation/i18n";
import {
  ExpenseRow,
  useTripExpensesViewModel,
} from "@screens/Travel/Detail/hooks";
import travelTestIds from "@screens/Travel/testIds";

import ActionMenu, { ActionMenuItem } from "../ActionMenu";
import useStyles from "./styles";

const ids = travelTestIds.expenses;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 144 section 8 ("Gastos"): totals per currency, the rows by day and the three actions of the trip.
function ExpensesSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useTripExpensesViewModel(trip, canWrite);
  const [menuFor, setMenuFor] = useState<string>();

  function subtitle(row: ExpenseRow): string {
    const parts = [...row.subtitleParts];

    if (row.isTransfer) {
      parts.push(t("travel.expenses.transfer"));
    }
    if (row.personal) {
      parts.push(
        t("travel.expenses.personalOf", { name: row.payerName ?? "" }),
      );
    } else if (row.sourceName) {
      parts.push(row.sourceName);
    }
    if (row.installment) {
      parts.push(
        t("travel.expenses.installmentOf", {
          count: row.installment.count,
          number: row.installment.number,
        }),
      );
    }
    if (row.projected) {
      parts.push(t("travel.expenses.projected"));
    }

    return parts.join(" · ");
  }

  function menuItems(row: ExpenseRow): ActionMenuItem[] {
    const items: ActionMenuItem[] = [];

    if (row.canOpen) {
      items.push({
        key: "open",
        label: t("travel.expenses.openInFinance"),
        onPress: () => vm.onOpenInFinance(row),
        testID: ids.rowOpen,
      });
    }
    if (row.canRemove && vm.canWrite) {
      items.push({
        destructive: true,
        key: "remove",
        label: t("travel.expenses.remove"),
        onPress: () => vm.onRemoveRequest(row),
        testID: ids.rowRemove,
      });
    }

    return items;
  }

  function trailingNote(row: ExpenseRow): string | undefined {
    if (row.outsideTotal) {
      return t("travel.expenses.outsideTotal");
    }
    if (row.personal) {
      return t("travel.expenses.readOnly");
    }

    return undefined;
  }

  function renderRow(row: ExpenseRow) {
    const items = menuItems(row);
    const note = trailingNote(row);

    return (
      <ListItem
        divider
        inset
        key={row.id}
        leading={
          <IconTile
            color={row.categoryColor}
            name={
              row.isTransfer ? "swap-horizontal" : (row.categoryIcon ?? "tag")
            }
          />
        }
        subtitle={subtitle(row)}
        testID={ids.row}
        title={row.title}
        trailing={
          <View style={styles.trailingRow}>
            <View style={styles.trailing}>
              <AmountText
                currency={row.currency}
                tone={row.isTransfer || row.projected ? "secondary" : undefined}
                type={row.isIncome ? "INCOME" : "EXPENSE"}
                value={row.valueCents}
              />
              {note ? <Text.Caption tone="secondary" value={note} /> : null}
            </View>
            {items.length > 0 ? (
              <ActionMenu
                anchor={
                  <IconButton
                    accessibilityLabel={t("travel.expenses.rowActions", {
                      name: row.title,
                    })}
                    name="dots-horizontal"
                    onPress={() => setMenuFor(row.id)}
                    testID={ids.rowActions}
                  />
                }
                closeLabel={t("common.actions.close")}
                items={items}
                onClose={() => setMenuFor(undefined)}
                title={row.title}
                visible={menuFor === row.id}
              />
            ) : null}
          </View>
        }
      />
    );
  }

  function renderTotals() {
    if (vm.totals.length === 0) {
      return null;
    }

    return (
      <View style={styles.tiles} testID={ids.totals}>
        {vm.totals.map((total) => (
          <View key={total.currency} style={styles.tileWrap}>
            <Card testID={`${ids.total}-${total.currency}`}>
              <View style={styles.tile}>
                <Text.Overline
                  value={t("travel.expenses.spentIn", {
                    currency: total.currency,
                  })}
                />
                <AmountText
                  currency={total.currency as CurrencyCode}
                  size="heading"
                  value={total.spent}
                />
                {total.planned !== 0 ? (
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.expenses.planned")}
                  />
                ) : null}
                {total.planned !== 0 ? (
                  <AmountText
                    currency={total.currency as CurrencyCode}
                    size="caption"
                    tone="secondary"
                    value={total.planned}
                  />
                ) : null}
              </View>
            </Card>
          </View>
        ))}
      </View>
    );
  }

  function renderList() {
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
        <EmptyState
          icon="wallet-outline"
          message={t("travel.expenses.empty.body")}
          testID={ids.empty}
          title={t("travel.expenses.empty.title")}
        />
      );
    }

    return (
      <View style={styles.list} testID={ids.list}>
        {vm.days.map((day) => (
          <View key={day.date} style={styles.day}>
            <Text.Overline value={day.label} />
            {day.rows.map(renderRow)}
          </View>
        ))}
        {vm.hasMore ? (
          <Button.Secondary
            fullWidth
            label={t("travel.expenses.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            testID={ids.loadMore}
          />
        ) : null}
      </View>
    );
  }

  function renderRemoveSheet() {
    const removing = vm.removing;
    const scoped = removing?.scoped;
    const row = removing?.row;
    let body = t("travel.remove.bodyPlain");

    if (row && scoped) {
      body = t("travel.remove.bodyScope", {
        name: row.title,
        position:
          scoped === "INSTALLMENT" && row.installment
            ? t("travel.remove.positionInstallment", {
                count: row.installment.count,
                number: row.installment.number,
              })
            : t("travel.remove.positionOccurrence", {
                number: row.occurrence?.number ?? 1,
              }),
      });
    }

    return (
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            fullWidth
            label={t("travel.remove.confirm")}
            loading={vm.isRemoving}
            onPress={vm.onRemoveConfirm}
            size="lg"
            testID={ids.removeConfirm}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.remove.cancel")}
            onPress={vm.onRemoveCancel}
            size="lg"
            testID={ids.removeCancel}
          />
        }
        onClose={vm.onRemoveCancel}
        size="dialog"
        testID={ids.removeSheet}
        title={t("travel.remove.title")}
        visible={!!removing}
      >
        <View style={styles.sheet}>
          <Text.Body value={body} />
          {scoped ? (
            <ChipGroup
              label={t(
                scoped === "INSTALLMENT"
                  ? "travel.remove.scopeInstallments"
                  : "travel.remove.scopeSeries",
              )}
              mode="single"
              onChange={(value) => vm.onScopeChange(value as TripUnlinkScope)}
              options={[
                {
                  label: t("travel.remove.onlyThis"),
                  value: TripUnlinkScope.ONLY_THIS,
                },
                {
                  label: t("travel.remove.thisAndNext"),
                  value: TripUnlinkScope.THIS_AND_NEXT,
                },
                {
                  label:
                    scoped === "INSTALLMENT" && row?.installment
                      ? t("travel.remove.all", {
                          count: row.installment.count,
                        })
                      : t("travel.remove.allSeries"),
                  value: TripUnlinkScope.ALL,
                },
              ]}
              testID={ids.removeScope}
              value={vm.scope}
            />
          ) : null}
        </View>
      </BottomSheet>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <Text.Heading
            testID={ids.title}
            value={t("travel.expenses.title", { count: vm.count })}
          />
          {vm.canWrite ? (
            <View style={styles.actions}>
              <Button.Secondary
                label={t("travel.expenses.bring")}
                onPress={vm.onBring}
                testID={ids.bring}
              />
              <Button.Primary
                icon="plus"
                label={t("travel.expenses.add")}
                onPress={vm.onAdd}
                testID={ids.add}
              />
            </View>
          ) : null}
        </View>
        {renderTotals()}
        {renderList()}
        <Text.Caption
          tone="secondary"
          value={`${t("travel.expenses.explainTitle")}: ${t("travel.expenses.explainBody")}`}
        />
      </View>
      {renderRemoveSheet()}
    </Card>
  );
}

export default ExpensesSection;
