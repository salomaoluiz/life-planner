import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  EmptyState,
  ErrorState,
  IconTile,
  LimitBar,
  ListItem,
  PaceStrip,
  Screen,
  StackedBar,
  StatTile,
  Text,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  percentLabel,
  REPORT_PREVIEW_COMPACT,
  ReportBar,
} from "@screens/Travel/models/reportModel";
import travelTestIds from "@screens/Travel/testIds";

import { TripReportVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.report;
const BAR_TONE = { accent: "accent", warning: "warning" } as const;
const BUDGET_TONE = {
  NONE: "accent",
  OK: "accent",
  OVER: "error",
  WARNING: "warning",
} as const;

function barTestId(bar: ReportBar): string {
  if (bar.phase === "BEFORE") {
    return ids.dayBefore;
  }

  return bar.phase === "AFTER" ? ids.dayAfter : ids.day(bar.date as string);
}

function Wide({ vm }: AdaptiveViewProps<TripReportVM>) {
  const { styles, theme } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const { report } = vm;
  const tints = {
    after: theme.colors.warning,
    before: theme.colors.accentText,
    during: theme.colors.accent,
  };

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function dayTitle(date: string): string {
    const [year, month, day] = date.split("-").map(Number);

    return new Intl.DateTimeFormat(vm.languageTag, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month - 1, day)));
  }

  function categoryName(categoryId: null | string): string {
    const name = categoryId ? vm.categoryNames.get(categoryId) : undefined;

    return name ?? t("travel.report.noCategory");
  }

  function phaseName(phase: "AFTER" | "BEFORE"): string {
    return t(
      phase === "BEFORE" ? "travel.report.before" : "travel.report.after",
    );
  }

  function barLabel(bar: ReportBar): string {
    if (bar.phase) {
      return `${phaseName(bar.phase)}: ${brl(bar.amount)}`;
    }

    const date = dayTitle(bar.date as string);

    return bar.isFuture
      ? t("travel.report.dayFuture", { date })
      : t("travel.report.dayA11y", { amount: brl(bar.amount), date });
  }

  function barDayLabel(bar: ReportBar): string {
    return bar.phase
      ? phaseName(bar.phase)
      : String(Number((bar.date as string).slice(8)));
  }

  function renderSummary() {
    if (!report) {
      return null;
    }

    const { summary } = report;

    return (
      <View style={styles.section}>
        <View style={styles.tiles}>
          <View style={styles.tile}>
            <StatTile
              extra={
                summary.estimated > 0
                  ? {
                      text: t("travel.report.estimated", {
                        amount: brl(summary.estimated),
                      }),
                    }
                  : undefined
              }
              label={t("travel.report.total")}
              testID={ids.summary.total}
              value={brl(summary.total)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t(pluralKey("travel.report.perDayHint", summary.days), {
                  count: summary.days,
                }),
              }}
              label={t("travel.report.perDay")}
              testID={ids.summary.perDay}
              value={brl(summary.perDay)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{
                text: t(
                  pluralKey(
                    "travel.report.perPersonHint",
                    report.trip.travelerCount,
                  ),
                  { count: report.trip.travelerCount },
                ),
              }}
              label={t("travel.report.perPerson")}
              testID={ids.summary.perPerson}
              value={brl(summary.perPerson)}
            />
          </View>
          <View style={styles.tile}>
            <StatTile
              extra={{ text: t("travel.report.perPersonDayHint") }}
              label={t("travel.report.perPersonDay")}
              testID={ids.summary.perPersonDay}
              value={brl(summary.perPersonPerDay)}
            />
          </View>
        </View>
        {report.iofPaid > 0 ? (
          <Text.Caption
            tone="secondary"
            value={`${t("travel.report.iofPaid")}: ${brl(report.iofPaid)}`}
          />
        ) : null}
        {summary.approxMissing > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.report.missing", { count: summary.approxMissing })}
          />
        ) : null}
        {summary.averageSoFar !== null ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.report.averageSoFar", {
              amount: brl(summary.averageSoFar),
            })}
          />
        ) : null}
        {summary.plannedStillToCome > 0 ? (
          <Callout testID={ids.stillToCome} tone="warning">
            <Text.Body
              value={t("travel.report.stillToCome", {
                amount: brl(summary.plannedStillToCome),
              })}
            />
          </Callout>
        ) : null}
      </View>
    );
  }

  function barOf(actual: number, budgeted: null | number): number {
    return budgeted && budgeted > 0 ? (actual / budgeted) * 100 : 0;
  }

  function renderSeeAll(
    show: boolean,
    total: number,
    previewed: number,
    onPress: () => void,
    labelWhenOpen: string,
  ) {
    if (!compact || total <= previewed) {
      return null;
    }

    return (
      <Button.Ghost
        inline
        label={
          show ? labelWhenOpen : t("travel.report.seeAll", { count: total })
        }
        onPress={onPress}
      />
    );
  }

  function renderBudget() {
    if (!report) {
      return null;
    }

    if (!report.budget) {
      return (
        <Card testID={ids.budget.empty} variant="dashed">
          <View style={styles.header}>
            <Text.Body
              tone="secondary"
              value={t("travel.report.budget.empty")}
            />
            {vm.canCreateBudget ? (
              <Button.Secondary
                label={t("travel.report.budget.create")}
                onPress={vm.onCreateBudget}
              />
            ) : null}
          </View>
        </Card>
      );
    }

    const { budget } = report;
    const limit =
      compact && !vm.showAllLines
        ? REPORT_PREVIEW_COMPACT.budget
        : budget.lines.length;
    const lines = budget.lines.slice(0, limit);

    return (
      <Card>
        <View style={styles.section}>
          <View style={styles.header}>
            <Text.Heading value={t("travel.report.budget.title")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.report.budget.header", {
                percent: Math.round(budget.usedBp / 100),
                total: brl(budget.total),
              })}
            />
          </View>
          {lines.map((line, index) => (
            <ListItem
              divider
              key={line.lineId}
              meta={
                <LimitBar
                  accessibilityLabel={t("travel.report.budget.lineA11y", {
                    actual: brl(line.actual),
                    budgeted: brl(line.budgeted),
                    category: categoryName(line.categoryId),
                  })}
                  consumedPct={barOf(line.actual, line.budgeted)}
                  projectedPct={0}
                  tone={BUDGET_TONE[line.state]}
                />
              }
              subtitle={`${t("travel.report.budget.planned")} ${brl(line.budgeted)} · ${t("travel.report.budget.difference")} ${brl(line.difference)}`}
              testID={ids.budget.line(index)}
              title={categoryName(line.categoryId)}
              trailing={<Text.BodyStrong value={brl(line.actual)} />}
            />
          ))}
          {renderSeeAll(
            vm.showAllLines,
            budget.lines.length,
            REPORT_PREVIEW_COMPACT.budget,
            vm.onToggleAllLines,
            t("travel.report.budget.title"),
          )}
          <ListItem
            divider
            meta={
              budget.other.budgeted !== null ? (
                <LimitBar
                  accessibilityLabel={t("travel.report.budget.others")}
                  consumedPct={barOf(
                    budget.other.actual,
                    budget.other.budgeted,
                  )}
                  projectedPct={0}
                  tone={BUDGET_TONE[budget.other.state]}
                />
              ) : undefined
            }
            subtitle={
              budget.other.budgeted !== null
                ? `${t("travel.report.budget.planned")} ${brl(budget.other.budgeted)}`
                : undefined
            }
            testID={ids.budget.line(budget.lines.length)}
            title={t("travel.report.budget.others")}
            trailing={<Text.BodyStrong value={brl(budget.other.actual)} />}
          />
        </View>
      </Card>
    );
  }

  function renderCategories() {
    if (!report) {
      return null;
    }

    const limit =
      compact && !vm.showAllCategories
        ? REPORT_PREVIEW_COMPACT.categories
        : vm.categories.length;
    const rows = vm.categories.slice(0, limit);

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.report.categories")} />
          {rows.map((row, index) => {
            const key = row.id ?? "none";
            const open = vm.openCategory === key && row.children.length > 0;
            const name = row.name ?? t("travel.report.noCategory");
            const caret = open ? " ▴" : " ▾";

            return (
              <View key={key}>
                <ListItem
                  accessibilityLabel={`${name}, ${brl(row.amount)}`}
                  divider
                  leading={
                    <IconTile color={row.tint} name={row.icon} size="sm" />
                  }
                  onPress={
                    row.children.length > 0
                      ? () => vm.onCategoryToggle(key)
                      : undefined
                  }
                  selected={open}
                  testID={ids.category(index)}
                  title={row.children.length > 0 ? `${name}${caret}` : name}
                  trailing={
                    <View style={styles.trailing}>
                      <Text.BodyStrong value={brl(row.amount)} />
                      <Text.Caption
                        tone="secondary"
                        value={percentLabel(row.bp)}
                      />
                    </View>
                  }
                />
                {open
                  ? row.children.map((child) => (
                      <ListItem
                        inset
                        key={child.id}
                        title={child.name}
                        trailing={<Text.Body value={brl(child.amount)} />}
                      />
                    ))
                  : null}
              </View>
            );
          })}
          {renderSeeAll(
            vm.showAllCategories,
            vm.categories.length,
            REPORT_PREVIEW_COMPACT.categories,
            vm.onToggleAllCategories,
            t("travel.report.categories"),
          )}
        </View>
      </Card>
    );
  }

  function renderPhases() {
    if (!report) {
      return null;
    }

    const { phases } = report;
    const total = phases.before + phases.during + phases.after;

    function share(amount: number): number {
      return total > 0 ? Math.max(0, amount) / total : 0;
    }
    function shareLabel(amount: number): string {
      return percentLabel(Math.round(share(amount) * 10000));
    }

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.report.phases")} />
          <StackedBar
            accessibilityLabel={t("travel.report.phases")}
            segments={[
              {
                id: "before",
                share: share(phases.before),
                tint: tints.before,
              },
              {
                id: "during",
                share: share(phases.during),
                tint: tints.during,
              },
              { id: "after", share: share(phases.after), tint: tints.after },
            ]}
          />
          <ListItem
            divider
            onPress={() => vm.onPhasePress("BEFORE")}
            subtitle={shareLabel(phases.before)}
            testID={ids.phase("before")}
            title={t("travel.report.before")}
            trailing={<Text.BodyStrong value={brl(phases.before)} />}
          />
          <ListItem
            divider
            subtitle={`${shareLabel(phases.during)} · ${t("travel.report.duringPerDay", { amount: brl(phases.duringPerDay) })}`}
            testID={ids.phase("during")}
            title={t("travel.report.during")}
            trailing={<Text.BodyStrong value={brl(phases.during)} />}
          />
          <ListItem
            divider
            onPress={() => vm.onPhasePress("AFTER")}
            subtitle={shareLabel(phases.after)}
            testID={ids.phase("after")}
            title={t("travel.report.after")}
            trailing={<Text.BodyStrong value={brl(phases.after)} />}
          />
        </View>
      </Card>
    );
  }

  function rateText(rate: null | string): string | undefined {
    if (!rate) {
      return undefined;
    }

    const decimal = vm.languageTag.startsWith("pt") ? "," : ".";

    return `${t("travel.report.currency.rate")} ${rate.replace(".", decimal)}`;
  }

  function renderCurrencies() {
    if (!report || (report.currencies.length === 0 && !report.exchangeResult)) {
      return null;
    }

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.report.currencies")} />
          {report.currencies.map((money) => (
            <ListItem
              divider
              key={money.currency}
              subtitle={rateText(money.rate)}
              testID={ids.currency(money.currency)}
              title={`${money.currency} · ${formatAmount(money.original, vm.languageTag, money.currency as CurrencyCode)}`}
              trailing={<Text.BodyStrong value={brl(money.brl)} />}
            />
          ))}
          {report.exchangeResult ? (
            <Text.BodyStrong
              testID={ids.exchangeResult}
              value={t("travel.currency.exchangeResult", {
                brl: brl(report.exchangeResult.brl),
              })}
            />
          ) : null}
        </View>
      </Card>
    );
  }

  function renderPayers() {
    // One payer on a trip of one traveler says nothing (the spec hides the block for a personal trip).
    if (
      !report ||
      (report.payers.length < 2 && report.trip.travelerCount <= 1)
    ) {
      return null;
    }

    return (
      <Card>
        <View style={styles.section}>
          <Text.Heading value={t("travel.report.whoPaid")} />
          {report.payers.map((payer, index) => (
            <ListItem
              divider
              key={payer.kind + (payer.userId ?? "")}
              subtitle={percentLabel(payer.bp)}
              testID={ids.payer(index)}
              title={
                payer.kind === "FAMILY"
                  ? t("travel.report.payers.family")
                  : t("travel.report.payers.personal", {
                      name: vm.userNames.get(payer.userId ?? "") ?? "",
                    })
              }
              trailing={<Text.BodyStrong value={brl(payer.amount)} />}
            />
          ))}
          <Text.Caption
            tone="secondary"
            value={t("travel.report.payers.footer")}
          />
        </View>
      </Card>
    );
  }

  function renderDays() {
    if (!report) {
      return null;
    }

    return (
      <Card>
        <View style={styles.section}>
          <View style={styles.header}>
            <Text.Heading value={t("travel.report.days")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.report.daysLine", {
                amount: brl(report.phases.duringPerDay),
              })}
            />
          </View>
          <PaceStrip
            bars={vm.bars.map((bar) => ({
              accessibilityLabel: barLabel(bar),
              dayLabel: barDayLabel(bar),
              heightPct: bar.heightPct,
              isFuture: bar.isFuture,
              isToday: bar.isToday,
              key: bar.key,
              testID: barTestId(bar),
              tone: BAR_TONE[bar.tone],
            }))}
            line
            onSelect={vm.onDayPress}
          />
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
    if (!report) {
      return null;
    }

    return (
      <>
        <View style={styles.header}>
          <View style={styles.head}>
            <Text.Title
              accessibilityRole="header"
              value={t("travel.report.title")}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.report.meta", {
                dates: vm.dateLine,
                days: t(
                  pluralKey("travel.report.daysCount", report.summary.days),
                  {
                    count: report.summary.days,
                  },
                ),
                travelers: t(
                  pluralKey(
                    "travel.report.travelersCount",
                    report.trip.travelerCount,
                  ),
                  { count: report.trip.travelerCount },
                ),
              })}
            />
            {report.closedAt ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.report.closedOn", {
                  date: report.closedAt
                    .slice(0, 10)
                    .split("-")
                    .reverse()
                    .join("/"),
                })}
              />
            ) : null}
          </View>
          {report.partial ? (
            <Badge label={t("travel.report.partial")} tone="warning" />
          ) : null}
        </View>
        <Text.Caption tone="secondary" value={t("travel.report.note")} />
        {renderSummary()}
        {vm.hasRows ? null : (
          <EmptyState
            icon="chart-bar"
            message={t("travel.report.empty")}
            testID={ids.empty}
            title={t("travel.report.title")}
          />
        )}
        {renderBudget()}
        {vm.hasRows ? (
          <>
            <View style={styles.columns}>
              <View style={styles.column}>{renderCategories()}</View>
              <View style={styles.column}>
                {renderPhases()}
                {renderCurrencies()}
                {renderPayers()}
              </View>
            </View>
            {renderDays()}
          </>
        ) : null}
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
          testID={ids.back}
        />
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
