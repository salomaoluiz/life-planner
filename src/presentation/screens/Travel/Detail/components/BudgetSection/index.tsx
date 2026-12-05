import { View } from "react-native";

import {
  AmountText,
  Button,
  Card,
  ErrorState,
  IconTile,
  LimitBar,
  Text,
  Touchable,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  BudgetFilter,
  BudgetRow,
  useBudgetSectionViewModel,
} from "@screens/Travel/Detail/hooks";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.budget;

interface Props {
  canWrite: boolean;
  // The line (or `OTHER`) the expenses below are filtered by.
  onSelect: (filter?: BudgetFilter) => void;
  selectedId?: string;
  trip: Trip;
}

// Spec 146 section 8 ("Orçamento"): four tiles and one row per line, above the expenses. A row is a button that filters
// the expenses; the state is always text, never only a color.
function BudgetSection({ canWrite, onSelect, selectedId, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  const vm = useBudgetSectionViewModel(trip, canWrite);
  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function rowName(row: BudgetRow): string {
    return row.isOther ? t("travel.budget.other") : row.name;
  }

  function rowHint(row: BudgetRow): string {
    if (row.isOther) {
      return t("travel.budget.otherHint");
    }

    const parts: string[] = [];

    if (row.restOfSubtree) {
      parts.push(t("travel.budget.rest"));
    } else if (row.hintNames.length > 0) {
      parts.push(
        t("travel.budget.includes", { names: row.hintNames.join(", ") }),
      );
    }
    if (row.archived) {
      parts.push(t("travel.budget.archived"));
    }

    return parts.join(" · ");
  }

  function statusText(row: BudgetRow): string {
    if (!row.status) {
      return "";
    }

    return t(row.status.key, {
      amount: brl(row.status.amountCents ?? 0),
      percent: row.status.percent ?? 0,
    } as never);
  }

  function percentOfRow(row: BudgetRow): number {
    return Math.round(row.consumedPct + row.plannedPct);
  }

  function renderRow(row: BudgetRow) {
    const selected = selectedId === row.id;
    const trailing = (
      <View style={compact ? styles.trailingCompact : styles.trailing}>
        <AmountText currency="BRL" size="body" value={row.spent} />
        {row.amount !== null ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.budget.of", { amount: brl(row.amount) })}
          />
        ) : null}
      </View>
    );
    const bar = (
      <View style={styles.body}>
        {row.amount !== null ? (
          <LimitBar
            accessibilityLabel={t("travel.budget.barLabel", {
              amount: brl(row.amount),
              name: rowName(row),
              percent: percentOfRow(row),
              spent: brl(row.spent),
            })}
            consumedPct={row.consumedPct}
            projectedPct={row.plannedPct}
            tone={row.tone}
          />
        ) : null}
        {row.status ? (
          <Text.Caption
            tone={row.state === "OK" ? "secondary" : undefined}
            value={statusText(row)}
          />
        ) : null}
      </View>
    );
    const hint = rowHint(row);
    const name = (
      <View style={compact ? styles.nameCompact : styles.name}>
        <Text.BodyStrong value={rowName(row)} />
        {hint ? <Text.Caption tone="secondary" value={hint} /> : null}
      </View>
    );

    return (
      <Touchable
        accessibilityLabel={rowName(row)}
        accessibilityRole="button"
        key={row.id}
        onPress={() =>
          onSelect(selected ? undefined : { id: row.id, name: rowName(row) })
        }
        selected={selected}
        testID={row.isOther ? ids.other : ids.line(row.index)}
      >
        {compact ? (
          <View style={[styles.row, styles.rowCompact]}>
            <View style={styles.rowTop}>
              <IconTile color={row.tint} name={row.icon} />
              {name}
              {trailing}
            </View>
            {bar}
          </View>
        ) : (
          <View style={styles.row}>
            <IconTile color={row.tint} name={row.icon} />
            {name}
            {bar}
            {trailing}
          </View>
        )}
      </Touchable>
    );
  }

  function renderTiles() {
    const budget = vm.budget;

    if (!budget) {
      return null;
    }

    const total = budget.total;
    const lineCount = budget.lines.length;
    const remainingNegative = total.remaining < 0;

    if (compact) {
      return (
        <View style={styles.tiles} testID={ids.tiles}>
          <View style={styles.tileWrap}>
            <View style={styles.tile}>
              <Text.Overline
                value={t("travel.budget.remaining", {
                  percent: vm.percentUsed,
                })}
              />
              <AmountText
                currency="BRL"
                size="heading"
                tone={remainingNegative ? "expense" : undefined}
                value={total.remaining}
              />
              {total.destinationRemaining ? (
                <Text.Caption
                  tone="secondary"
                  value={t("travel.budget.destinationRemaining", {
                    amount: formatAmount(
                      total.destinationRemaining.amount,
                      vm.languageTag,
                      total.destinationRemaining.currency as "EUR",
                    ),
                  })}
                />
              ) : null}
            </View>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.tiles} testID={ids.tiles}>
        <View style={styles.tileWrap}>
          <Card>
            <View style={styles.tile}>
              <Text.Overline value={t("travel.budget.budgeted")} />
              <AmountText currency="BRL" size="heading" value={total.amount} />
              <Text.Caption
                tone="secondary"
                value={t(pluralKey("travel.budget.budgetedHint", lineCount), {
                  count: lineCount,
                })}
              />
            </View>
          </Card>
        </View>
        <View style={styles.tileWrap}>
          <Card>
            <View style={styles.tile}>
              <Text.Overline value={t("travel.budget.spent")} />
              <AmountText currency="BRL" size="heading" value={total.spent} />
              {total.estimated !== 0 ? (
                <Text.Caption
                  tone="secondary"
                  value={t("travel.budget.includesEstimated", {
                    amount: brl(total.estimated),
                  })}
                />
              ) : null}
            </View>
          </Card>
        </View>
        <View style={styles.tileWrap}>
          <Card>
            <View style={styles.tile}>
              <Text.Overline value={t("travel.budget.planned")} />
              <AmountText
                currency="BRL"
                size="heading"
                tone="secondary"
                value={total.planned}
              />
            </View>
          </Card>
        </View>
        <View style={styles.tileWrap}>
          <Card accent={total.state !== "OK"}>
            <View style={styles.tile}>
              <Text.Overline
                value={t("travel.budget.remaining", {
                  percent: vm.percentUsed,
                })}
              />
              <AmountText
                currency="BRL"
                size="heading"
                tone={remainingNegative ? "expense" : undefined}
                value={total.remaining}
              />
              {total.destinationRemaining ? (
                <Text.Caption
                  tone="secondary"
                  value={t("travel.budget.destinationRemaining", {
                    amount: formatAmount(
                      total.destinationRemaining.amount,
                      vm.languageTag,
                      total.destinationRemaining.currency as "EUR",
                    ),
                  })}
                />
              ) : null}
            </View>
          </Card>
        </View>
      </View>
    );
  }

  // Spec 147 FR 19: while planning, what the budget gives per day of the trip (the day panel starts with the trip).
  function renderPerDay() {
    const perDay = vm.budget?.perDay;

    if (!perDay || trip.status !== TripStatus.PLANNING) {
      return null;
    }

    return (
      <View style={styles.tiles} testID={ids.perDay}>
        <View style={styles.tileWrap}>
          <Card>
            <View style={styles.tile}>
              <Text.Overline value={t("travel.budget.perDayDaily")} />
              <AmountText currency="BRL" size="heading" value={perDay.daily} />
            </View>
          </Card>
        </View>
        <View style={styles.tileWrap}>
          <Card>
            <View style={styles.tile}>
              <Text.Overline value={t("travel.budget.perDayTotal")} />
              <AmountText
                currency="BRL"
                size="heading"
                tone="secondary"
                value={perDay.total}
              />
            </View>
          </Card>
        </View>
        <Text.Caption tone="secondary" value={t("travel.budget.perDayHint")} />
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
    if (vm.isEmpty) {
      return (
        <View style={styles.empty} testID={ids.empty}>
          <Text.Heading value={t("travel.budget.empty.title")} />
          <Text.Body tone="secondary" value={t("travel.budget.empty.body")} />
          {vm.canEdit ? (
            <Button.Primary
              label={t("travel.budget.empty.create")}
              onPress={vm.onEdit}
              testID={ids.emptyCreate}
            />
          ) : null}
        </View>
      );
    }

    const visible =
      compact && !vm.showAll ? vm.rows.slice(0, vm.previewCount) : vm.rows;

    return (
      <>
        {renderTiles()}
        {renderPerDay()}
        {vm.budget && vm.budget.total.approxMissing > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.budget.missingRate", {
              count: vm.budget.total.approxMissing,
            })}
          />
        ) : null}
        <View style={styles.rows}>{visible.map(renderRow)}</View>
        {compact && vm.rows.length > vm.previewCount ? (
          <Button.Ghost
            inline
            label={
              vm.showAll
                ? t("common.actions.close")
                : t("travel.budget.seeAll", { count: vm.rows.length })
            }
            onPress={vm.onToggleAll}
            testID={ids.seeAll}
          />
        ) : null}
      </>
    );
  }

  if (vm.hidden) {
    return null;
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <Text.Heading
            accessibilityRole="header"
            value={t("travel.budget.title")}
          />
          {vm.canEdit && vm.budget ? (
            <Button.Secondary
              label={t("travel.budget.edit")}
              onPress={vm.onEdit}
              testID={ids.edit}
            />
          ) : null}
        </View>
        {renderBody()}
      </View>
    </Card>
  );
}

export default BudgetSection;
