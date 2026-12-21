import { StyleSheet, View } from "react-native";

import { AmountText, Card, Divider, Highlight, Icon, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useKitTheme } from "@components/utils/useKitTheme";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag } from "@presentation/i18n";
import InboxShareLine from "@screens/Financial/components/InboxShareLine";
import UpdatingTotal from "@screens/Financial/Transactions/components/UpdatingTotal";
import { MonthSummaryValues } from "@screens/Financial/Transactions/models/favoriteMonthSummary";
import { hasProjected } from "@screens/Financial/Transactions/models/monthResult";

import { SummaryTableColumn } from "../FavoriteTable";
import { MonthSummaryProps } from "../types";

const LABEL_WIDTH = 92;

type RowKey = keyof MonthSummaryValues;

interface RowSpec {
  key: RowKey;
  kind: "detail" | "pending" | "result";
  label: string;
  px: number;
  tone: "expense" | "income" | "result";
}

// Fix-7 B: the month summary of the phone. Fixed label column, two equal value columns, currency named once in the
// subtitle, so no figure is ever clipped. Web and tablet keep the regular card.
function MonthSummaryCompact(props: MonthSummaryProps) {
  const { colors, spacing } = useKitTheme();
  const localeTag = useLocaleTag();
  const currency = props.currency ?? DEFAULT_CURRENCY;
  const styles = StyleSheet.create({
    cell: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      justifyContent: "flex-end",
      minWidth: 0,
      paddingHorizontal: spacing.sm,
    },
    header: { gap: 2, padding: spacing.md, paddingBottom: spacing.sm },
    headerName: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.xxs,
      minWidth: 0,
    },
    indent: { paddingLeft: spacing.md },
    label: {
      justifyContent: "center",
      paddingLeft: spacing.md,
      width: LABEL_WIDTH,
    },
    row: { alignItems: "stretch", flexDirection: "row" },
    totalCell: { paddingRight: spacing.md },
  });

  function resultTone(cents: number) {
    return cents < 0 ? undefined : "income";
  }

  function renderTable(
    columns: SummaryTableColumn[],
    labels: NonNullable<MonthSummaryProps["tableLabels"]>,
    rowA11yLabel: NonNullable<MonthSummaryProps["rowA11yLabel"]>,
  ) {
    const anyProjected = columns.some((column) => hasProjected(column.values));
    const allRows: RowSpec[] = [
      {
        key: "balanceCents",
        kind: "result",
        label: labels.result,
        px: 15,
        tone: "result",
      },
      {
        key: "incomeCents",
        kind: "detail",
        label: labels.income,
        px: 13,
        tone: "income",
      },
      {
        key: "toReceiveCents",
        kind: "pending",
        label: labels.toReceive,
        px: 12,
        tone: "income",
      },
      {
        key: "expenseCents",
        kind: "detail",
        label: labels.expenses,
        px: 13,
        tone: "expense",
      },
      {
        key: "toPayCents",
        kind: "pending",
        label: labels.toPay,
        px: 12,
        tone: "expense",
      },
    ];
    // FR 11: nothing pending, nothing to show (future months usually).
    const rows = allRows.filter(
      (spec) =>
        spec.kind !== "pending" ||
        columns.some((column) => column.values[spec.key] !== 0),
    );

    function cellStyle(index: number) {
      return [styles.cell, index === columns.length - 1 && styles.totalCell];
    }

    function renderAmount(spec: RowSpec, column: SummaryTableColumn) {
      const cents = column.values[spec.key];
      const primary = column.emphasis === "primary";
      const negative = spec.tone === "result" && cents < 0;
      let tone: "expense" | "income" | "secondary" | undefined;
      if (spec.tone === "result") {
        tone = negative ? undefined : "income";
      } else {
        tone = primary ? spec.tone : "secondary";
      }
      let fontSize = spec.px;
      if (spec.kind === "result" && primary) {
        fontSize = 17;
      }

      return (
        <UpdatingTotal updating={props.updating}>
          <AmountText
            currency={currency}
            fit
            fontSize={fontSize}
            hideSymbol
            size={spec.kind === "result" ? "heading" : "body"}
            testID={`${props.tableTestID}-${column.key}-${spec.key}`}
            tone={tone}
            type={negative ? "EXPENSE" : undefined}
            value={Math.abs(cents)}
          />
        </UpdatingTotal>
      );
    }

    function a11yValue(spec: RowSpec, column: SummaryTableColumn) {
      const cents = column.values[spec.key];

      return formatAmount(
        cents,
        localeTag,
        currency,
        spec.tone === "result" && cents < 0 ? "EXPENSE" : undefined,
      );
    }

    return (
      <View testID={props.tableTestID}>
        <View style={styles.row}>
          <View style={styles.label} />
          {columns.map((column, index) => (
            <Highlight
              active={column.emphasis === "primary"}
              fill
              key={column.key}
              testID={`${props.tableTestID}-${column.key}-header`}
              tone={"warning"}
            >
              <View
                style={[...cellStyle(index), { paddingVertical: spacing.sm }]}
              >
                {column.emphasis === "primary" ? (
                  <View style={styles.headerName}>
                    <Icon color={colors.warning} name={"star"} size={12} />
                    <Text.BodyStrong numberOfLines={1} value={column.label} />
                  </View>
                ) : (
                  <Text.Caption tone={"secondary"} value={column.label} />
                )}
              </View>
            </Highlight>
          ))}
        </View>
        {rows.map((spec) => (
          <View key={spec.key}>
            {spec.kind === "pending" ? null : <Divider />}
            <View
              accessibilityLabel={rowA11yLabel(
                spec.kind === "result" && anyProjected
                  ? labels.resultWithProjectedA11y
                  : spec.label,
                columns.map((column) => a11yValue(spec, column)),
              )}
              accessible
              style={[
                styles.row,
                { minHeight: spec.kind === "pending" ? 28 : 40 },
              ]}
            >
              <View style={styles.label}>
                {spec.kind === "pending" ? (
                  <View style={styles.indent}>
                    <Text.Caption tone={"secondary"} value={spec.label} />
                  </View>
                ) : (
                  <Text.BodyStrong value={spec.label} />
                )}
                {spec.kind === "result" && anyProjected ? (
                  <Text.Caption
                    tone={"secondary"}
                    value={labels.withProjected}
                  />
                ) : null}
              </View>
              {columns.map((column, index) => (
                <Highlight
                  active={column.emphasis === "primary"}
                  fill
                  key={column.key}
                  tone={"warning"}
                >
                  <View style={[...cellStyle(index), { flex: 1 }]}>
                    {renderAmount(spec, column)}
                  </View>
                </Highlight>
              ))}
            </View>
          </View>
        ))}
        {columns.some(
          (column) =>
            column.values.projectedIncomeCents > 0 ||
            column.values.projectedExpenseCents > 0,
        ) ? (
          <View>
            <Divider />
            <View style={[styles.row, { minHeight: 44 }]}>
              <View style={styles.label}>
                <Text.Caption tone={"secondary"} value={labels.projected} />
              </View>
              {columns.map((column, index) => (
                <Highlight
                  active={column.emphasis === "primary"}
                  fill
                  key={column.key}
                  tone={"warning"}
                >
                  <View
                    style={[
                      ...cellStyle(index),
                      {
                        alignItems: "flex-end",
                        flexDirection: "column",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    {renderProjected(
                      column.key,
                      column.values.projectedIncomeCents,
                      column.values.projectedExpenseCents,
                    )}
                  </View>
                </Highlight>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    );
  }

  // Signs tell income from expense without relying on color only (FR 9).
  function renderProjected(
    columnKey: string,
    incomeCents: number,
    expenseCents: number,
  ) {
    return (
      <>
        {incomeCents > 0 ? (
          <AmountText
            currency={currency}
            fit
            fontSize={12}
            hideSymbol
            sign={"+"}
            testID={`${props.tableTestID}-${columnKey}-projectedIncomeCents`}
            tone={"income"}
            value={incomeCents}
          />
        ) : null}
        {expenseCents > 0 ? (
          <AmountText
            currency={currency}
            fit
            fontSize={12}
            hideSymbol
            sign={"−"}
            testID={`${props.tableTestID}-${columnKey}-projectedExpenseCents`}
            tone={"expense"}
            value={expenseCents}
          />
        ) : null}
      </>
    );
  }

  if (props.columns?.length && props.tableLabels && props.rowA11yLabel) {
    return (
      <Card customStyles={{ padding: 0 }} testID={props.testID}>
        <View style={styles.header}>
          <Text.Overline tone={"secondary"} value={props.balanceLabel} />
          <Text.Caption
            testID={props.scopeTestID}
            tone={"secondary"}
            value={props.valuesInLabel ?? props.scopeLabel}
          />
        </View>
        <Divider />
        {renderTable(props.columns, props.tableLabels, props.rowA11yLabel)}
      </Card>
    );
  }

  const negative = props.balanceCents < 0;
  const projected = hasProjected({
    projectedExpenseCents: props.projectedExpenseCents ?? 0,
    projectedIncomeCents: props.projectedIncomeCents ?? 0,
  });
  const single = StyleSheet.create({
    amounts: { alignItems: "flex-end", flexShrink: 0, gap: 2 },
    metric: { flex: 1, gap: 2, minWidth: 0, padding: spacing.md },
    metricRight: { alignItems: "flex-end" },
    metrics: { flexDirection: "row" },
    pending: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    projectedRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      justifyContent: "space-between",
      padding: spacing.md,
      paddingVertical: spacing.sm,
    },
    projectedValues: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.md,
    },
    top: {
      alignItems: "flex-end",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
      padding: spacing.md,
    },
    topLabel: { flex: 1, gap: 2, minWidth: 0 },
  });

  return (
    <Card customStyles={{ padding: 0 }} testID={props.testID}>
      <View style={single.top}>
        <View style={single.topLabel}>
          <Text.Overline tone={"secondary"} value={props.balanceLabel} />
          <Text.Caption
            testID={props.scopeTestID}
            tone={"secondary"}
            value={props.scopeLabel}
          />
        </View>
        <View style={single.amounts}>
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={currency}
              fit
              fontSize={20}
              size={"heading"}
              tone={negative ? undefined : resultTone(props.balanceCents)}
              type={negative ? "EXPENSE" : undefined}
              value={Math.abs(props.balanceCents)}
            />
          </UpdatingTotal>
          {projected && props.withProjectedLabel ? (
            <Text.Caption tone={"secondary"} value={props.withProjectedLabel} />
          ) : null}
        </View>
      </View>
      <Divider />
      <View style={single.metrics}>
        <View style={single.metric}>
          <Text.Overline tone={"secondary"} value={props.incomesLabel} />
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={currency}
              fit
              fontSize={15}
              testID={props.incomeTestID}
              tone={"income"}
              value={props.incomeCents}
            />
          </UpdatingTotal>
          {props.toReceiveLabel && props.toReceiveCents ? (
            <View style={single.pending}>
              <Text.Caption tone={"secondary"} value={props.toReceiveLabel} />
              <AmountText
                currency={currency}
                fit
                fontSize={12}
                testID={props.toReceiveTestID}
                tone={"income"}
                value={props.toReceiveCents}
              />
            </View>
          ) : null}
          <InboxShareLine
            amountCents={props.inbox?.incomeCents ?? 0}
            count={props.inbox?.incomeCents ? props.inbox.count : 0}
            currency={props.currency}
            place="monthToReceive"
          />
        </View>
        <Divider vertical />
        <View style={[single.metric, single.metricRight]}>
          <Text.Overline tone={"secondary"} value={props.expensesLabel} />
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={currency}
              fit
              fontSize={15}
              testID={props.expenseTestID}
              tone={"expense"}
              value={props.expenseCents}
            />
          </UpdatingTotal>
          {props.toPayLabel && props.toPayCents ? (
            <View style={single.pending}>
              <Text.Caption tone={"secondary"} value={props.toPayLabel} />
              <AmountText
                currency={currency}
                fit
                fontSize={12}
                testID={props.toPayTestID}
                tone={"expense"}
                value={props.toPayCents}
              />
            </View>
          ) : null}
          <InboxShareLine
            amountCents={-(props.inbox?.expenseCents ?? 0)}
            count={props.inbox?.expenseCents ? props.inbox.count : 0}
            currency={props.currency}
            place="monthToPay"
          />
        </View>
      </View>
      {props.projectedLabel && projected ? (
        <>
          <Divider />
          <View style={single.projectedRow} testID={props.projectedTestID}>
            <Text.Caption tone={"secondary"} value={props.projectedLabel} />
            <View style={single.projectedValues}>
              {props.projectedIncomeCents ? (
                <AmountText
                  currency={currency}
                  fontSize={12}
                  sign={"+"}
                  tone={"income"}
                  value={props.projectedIncomeCents}
                />
              ) : null}
              {props.projectedExpenseCents ? (
                <AmountText
                  currency={currency}
                  fontSize={12}
                  sign={"−"}
                  tone={"expense"}
                  value={props.projectedExpenseCents}
                />
              ) : null}
            </View>
          </View>
        </>
      ) : null}
    </Card>
  );
}

export default MonthSummaryCompact;
