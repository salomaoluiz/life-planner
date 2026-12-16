import { View } from "react-native";

import {
  AmountText,
  Button,
  Callout,
  Card,
  ErrorState,
  IconTile,
  LimitBar,
  ListItem,
  PaceStrip,
  Text,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { TripDayAvailable } from "@domain/entities/travel/TripDayEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  DayExpenseRow,
  useTripDayViewModel,
} from "@screens/Travel/Detail/hooks";
import { PaceBar } from "@screens/Travel/models/dayModel";
import travelTestIds from "@screens/Travel/testIds";

import ItineraryToday from "../ItineraryToday";
import useStyles from "./styles";

const ids = travelTestIds.day;
// The panel lists this many of today's expenses on the wide layout and on the compact one.
const ROWS_WIDE = 5;
const ROWS_COMPACT = 3;
const CALLOUT_TONES = {
  accent: "accent",
  error: "expense",
  warning: "warning",
} as const;

interface Props {
  canWrite: boolean;
  // Spec 147 FR 17: the day the expenses below are filtered by (tapping a bar), with the chip that clears it.
  onSelectDate: (date?: string) => void;
  selectedDate?: string;
  trip: Trip;
}

// Spec 147 section 8 ("Hoje"): what can still be spent today, today's expenses and the pace of each day.
function DaySection({ canWrite, onSelectDate, selectedDate, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  const vm = useTripDayViewModel(trip, canWrite);
  const day = vm.day;

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function dateTitle(date: string): string {
    const [year, month, dayOfMonth] = date.split("-").map(Number);

    return new Intl.DateTimeFormat(vm.languageTag, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
      weekday: "short",
    }).format(new Date(Date.UTC(year, month - 1, dayOfMonth)));
  }

  function barLabel(bar: PaceBar): string {
    const date = dateTitle(bar.date);

    return bar.isFuture
      ? t("travel.day.paceFuture", { date })
      : t("travel.day.paceDay", { amount: brl(bar.spent), date });
  }

  function statusText(available: TripDayAvailable): string {
    return t(pluralKey("travel.day.status", available.daysLeft), {
      amount: brl(available.allowance?.spentToday ?? 0),
      count: available.daysLeft,
      percent: vm.percent,
    });
  }

  function renderBudgetAction() {
    if (!vm.canEditBudget) {
      return null;
    }

    return (
      <View style={styles.actions}>
        <Button.Secondary
          label={t(
            vm.hasBudget ? "travel.budget.edit" : "travel.budget.empty.create",
          )}
          onPress={vm.onEditBudget}
          testID={ids.editBudget}
        />
      </View>
    );
  }

  function renderAllowance(available: TripDayAvailable) {
    const allowance = available.allowance;

    if (!allowance) {
      return null;
    }

    const over = allowance.leftToday < 0;
    const destination = allowance.destination
      ? t("travel.day.destination", {
          allowance: brl(allowance.amount),
          amount: formatAmount(
            allowance.destination.amount,
            vm.languageTag,
            allowance.destination.currency as CurrencyCode,
          ),
        })
      : t("travel.day.paceLine", { amount: brl(allowance.amount) });

    return (
      <Callout testID={ids.allowance} tone={CALLOUT_TONES[vm.tone]}>
        <Text.Overline
          value={t(over ? "travel.day.overToday" : "travel.day.canSpend")}
        />
        <View testID={ids.leftToday}>
          <Text.Display
            value={
              over
                ? t("travel.day.overAmount", {
                    amount: brl(-allowance.leftToday),
                  })
                : brl(allowance.leftToday)
            }
          />
        </View>
        <Text.Caption tone="secondary" value={destination} />
        <LimitBar
          accessibilityLabel={statusText(available)}
          consumedPct={allowance.usedBp / 100}
          projectedPct={0}
          tone={vm.tone}
        />
        <Text.Caption
          tone={vm.tone === "accent" ? "secondary" : undefined}
          value={statusText(available)}
        />
      </Callout>
    );
  }

  function renderExhausted(available: TripDayAvailable) {
    return (
      <Callout testID={ids.exhausted} tone="expense">
        <Text.Overline
          value={t("travel.day.exhausted.title", {
            amount: brl(available.exhaustedBy ?? 0),
          })}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.day.exhausted.body", {
            amount: brl(available.fallback?.spentToday ?? 0),
          })}
        />
        {renderBudgetAction()}
      </Callout>
    );
  }

  function renderFallback(available: TripDayAvailable) {
    const fallback = available.fallback;

    return (
      <Callout testID={ids.fallback} tone="neutral">
        <Text.Overline value={t("travel.day.fallback.spentToday")} />
        <AmountText
          currency="BRL"
          size="display"
          value={fallback?.spentToday ?? 0}
        />
        {fallback?.averagePerDay !== undefined ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.day.fallback.average", {
              amount: brl(fallback.averagePerDay),
            })}
          />
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t(
            vm.hasBudget
              ? "travel.day.fallback.noDailyLine"
              : "travel.day.fallback.createBudget",
          )}
        />
        {renderBudgetAction()}
      </Callout>
    );
  }

  function renderHero(available: TripDayAvailable) {
    if (available.state === "EXHAUSTED") {
      return renderExhausted(available);
    }

    return available.state === "NO_DAILY"
      ? renderFallback(available)
      : renderAllowance(available);
  }

  function rowSubtitle(row: DayExpenseRow): string {
    const parts = [...row.subtitleParts];

    if (row.personal) {
      parts.push(
        t("travel.expenses.personalOf", { name: row.payerName ?? "" }),
      );
    }
    if (row.estimated) {
      parts.push(t("financial.estimated"));
    }

    return parts.join(" · ");
  }

  function renderExpenses(available: TripDayAvailable) {
    const rows = vm.rows.slice(0, compact ? ROWS_COMPACT : ROWS_WIDE);

    return (
      <View style={styles.column}>
        <Text.Overline
          value={t("travel.day.expensesToday", {
            count: available.today.count,
          })}
        />
        {rows.length === 0 ? (
          <Text.Caption tone="secondary" value={t("travel.day.noExpenses")} />
        ) : (
          rows.map((row, index) => (
            <ListItem
              divider
              key={row.id}
              leading={
                <IconTile
                  color={row.categoryColor}
                  name={row.categoryIcon ?? "tag"}
                />
              }
              subtitle={rowSubtitle(row)}
              testID={ids.expense(index)}
              title={row.title}
              trailing={
                <View>
                  <AmountText
                    currency={row.currency}
                    type={row.isIncome ? "INCOME" : "EXPENSE"}
                    value={row.valueCents}
                  />
                  {row.original ? (
                    <Text.Caption
                      tone="secondary"
                      value={formatAmount(
                        row.original.amount,
                        vm.languageTag,
                        row.original.currency as CurrencyCode,
                      )}
                    />
                  ) : null}
                </View>
              }
            />
          ))
        )}
        {available.today.count > rows.length ? (
          <Button.Ghost
            inline
            label={t("travel.day.seeAll", { count: available.today.count })}
            onPress={() => onSelectDate(available.date)}
            testID={ids.seeAll}
          />
        ) : null}
      </View>
    );
  }

  // Spec 162 FR 19: the wallets of the trip with their balance, "Add expense" and "Count cash".
  function renderWallets(available: TripDayAvailable) {
    if (available.wallets.length === 0) {
      return null;
    }

    return (
      <View style={styles.column} testID={ids.wallets}>
        <Text.Overline value={t("travel.currency.wallets")} />
        {available.wallets.map((wallet) => (
          <ListItem
            divider
            key={wallet.accountId}
            subtitle={t("travel.currency.heldBrl", {
              brl: brl(wallet.approxBrl),
            })}
            title={wallet.name}
            trailing={
              <View>
                <AmountText
                  currency={(vm.currency ?? "USD") as CurrencyCode}
                  value={wallet.balance}
                />
                {vm.canAdd ? (
                  <Button.Ghost
                    inline
                    label={t("travel.currency.count.title")}
                    onPress={() => vm.onCountCash(wallet.accountId)}
                    testID={ids.countCash}
                  />
                ) : null}
              </View>
            }
          />
        ))}
      </View>
    );
  }

  function renderPace(available: TripDayAvailable) {
    const allowance = available.allowance?.amount;

    return (
      <View style={styles.pace}>
        <View style={styles.paceHeader}>
          <Text.Overline value={t("travel.day.pace")} />
          {allowance ? (
            <Text.Caption
              tone="secondary"
              value={t("travel.day.paceLine", { amount: brl(allowance) })}
            />
          ) : null}
        </View>
        <PaceStrip
          bars={vm.bars.map((bar) => ({
            accessibilityLabel: barLabel(bar),
            dayLabel: bar.day,
            heightPct: bar.heightPct,
            isFuture: bar.isFuture,
            isToday: bar.isToday,
            key: bar.date,
            selected: selectedDate === bar.date,
            testID: ids.pace(bar.date),
            tone: bar.tone,
          }))}
          compact={compact}
          line={!!allowance}
          onSelect={(date) =>
            onSelectDate(selectedDate === date ? undefined : date)
          }
        />
      </View>
    );
  }

  function renderOutside(available: TripDayAvailable) {
    if (
      available.outsideDaily.spentToday === 0 &&
      vm.outsideNames.length === 0
    ) {
      return null;
    }

    return (
      <Text.Caption
        testID={ids.outsideDaily}
        tone="secondary"
        value={t("travel.day.outsideDaily", {
          amount: brl(available.outsideDaily.spentToday),
          names: vm.outsideNames.join(", "),
        })}
      />
    );
  }

  if (vm.isHidden || (!day && !vm.isLoading && !vm.errorKey)) {
    return null;
  }
  if (vm.isLoading) {
    return <Skeleton.Card testID={ids.section} />;
  }
  if (vm.errorKey || !day) {
    return (
      <ErrorState
        message={t(vm.errorKey ?? "travel.expenses.error")}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
        testID={ids.section}
      />
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <Text.Heading
            value={t("travel.day.title", { date: dateTitle(day.date) })}
          />
          {vm.canAdd ? (
            <Button.Primary
              label={t("travel.day.addExpense")}
              onPress={vm.onAdd}
              testID={ids.addExpense}
            />
          ) : null}
        </View>
        <View style={styles.columns}>
          <View style={styles.column}>
            {renderHero(day)}
            {renderOutside(day)}
          </View>
          {renderExpenses(day)}
          {renderWallets(day)}
          <ItineraryToday canWrite={canWrite} trip={trip} />
        </View>
        {renderPace(day)}
      </View>
    </Card>
  );
}

export default DaySection;
