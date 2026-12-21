import { StyleSheet, View } from "react-native";

import {
  AmountText,
  Button,
  Card,
  Divider,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import InboxShareLine from "@screens/Financial/components/InboxShareLine";
import UpdatingTotal from "@screens/Financial/Transactions/components/UpdatingTotal";

import MonthSummaryCompact from "./Compact";
import FavoriteTable from "./FavoriteTable";
import { MonthSummaryProps } from "./types";

function MonthSummary(props: MonthSummaryProps) {
  const { spacing } = useKitTheme();
  const { density } = useDensity();
  const styles = StyleSheet.create({
    column: {
      flex: 1,
      gap: spacing.xs,
      paddingVertical: spacing.md,
    },
    columnLeft: { paddingLeft: spacing.lg, paddingRight: spacing.md },
    columnRight: { paddingLeft: spacing.md, paddingRight: spacing.lg },
    metrics: { flexDirection: "row" },
    pending: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    projected: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    top: { gap: spacing.xs, padding: spacing.lg },
  });

  if (props.isLoading) {
    return <Skeleton.Card />;
  }

  if (props.isError) {
    return (
      <Card>
        <Text.Body tone={"expense"} value={props.errorMessage} />
        <Button.Ghost inline label={props.retryLabel} onPress={props.onRetry} />
      </Card>
    );
  }

  if (density === "compact") {
    return <MonthSummaryCompact {...props} />;
  }

  if (props.columns?.length && props.tableLabels && props.rowA11yLabel) {
    return (
      <Card customStyles={{ padding: 0 }} testID={props.testID}>
        <View style={styles.top}>
          <Text.Overline tone={"secondary"} value={props.balanceLabel} />
          <Text.Caption
            testID={props.scopeTestID}
            tone={"secondary"}
            value={props.scopeLabel}
          />
        </View>
        <FavoriteTable
          columns={props.columns}
          currency={props.currency}
          labels={props.tableLabels}
          rowA11yLabel={props.rowA11yLabel}
          testID={props.tableTestID}
          updating={props.updating}
        />
      </Card>
    );
  }

  const negative = props.balanceCents < 0;

  return (
    <Card customStyles={{ padding: 0 }} testID={props.testID}>
      <View style={styles.top}>
        <Text.Overline tone={"secondary"} value={props.balanceLabel} />
        <UpdatingTotal updating={props.updating}>
          <AmountText
            currency={props.currency ?? DEFAULT_CURRENCY}
            size={"heading"}
            type={negative ? "EXPENSE" : undefined}
            value={Math.abs(props.balanceCents)}
          />
        </UpdatingTotal>
        {props.withProjectedLabel &&
        (props.projectedExpenseCents || props.projectedIncomeCents) ? (
          <Text.Caption tone={"secondary"} value={props.withProjectedLabel} />
        ) : null}
        <Text.Caption
          testID={props.scopeTestID}
          tone={"secondary"}
          value={props.scopeLabel}
        />
      </View>
      <Divider />
      <View style={styles.metrics}>
        <View style={[styles.column, styles.columnLeft]}>
          <Text.Overline tone={"secondary"} value={props.incomesLabel} />
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={props.currency ?? DEFAULT_CURRENCY}
              testID={props.incomeTestID}
              tone={"income"}
              value={props.incomeCents}
            />
          </UpdatingTotal>
          {props.toReceiveLabel ? (
            <View style={styles.pending}>
              <Text.Caption tone={"secondary"} value={props.toReceiveLabel} />
              <AmountText
                currency={props.currency ?? DEFAULT_CURRENCY}
                size={"caption"}
                testID={props.toReceiveTestID}
                tone={"income"}
                value={props.toReceiveCents ?? 0}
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
        <View style={[styles.column, styles.columnRight]}>
          <Text.Overline tone={"secondary"} value={props.expensesLabel} />
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={props.currency ?? DEFAULT_CURRENCY}
              testID={props.expenseTestID}
              tone={"expense"}
              value={props.expenseCents}
            />
          </UpdatingTotal>
          {props.toPayLabel ? (
            <View style={styles.pending}>
              <Text.Caption tone={"secondary"} value={props.toPayLabel} />
              <AmountText
                currency={props.currency ?? DEFAULT_CURRENCY}
                size={"caption"}
                testID={props.toPayTestID}
                tone={"expense"}
                value={props.toPayCents ?? 0}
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
      {props.projectedLabel &&
      (props.projectedExpenseCents || props.projectedIncomeCents) ? (
        <>
          <Divider />
          <View style={styles.projected} testID={props.projectedTestID}>
            <Text.Caption tone={"secondary"} value={props.projectedLabel} />
            <View style={styles.pending}>
              {props.projectedIncomeCents ? (
                <AmountText
                  currency={props.currency ?? DEFAULT_CURRENCY}
                  size={"caption"}
                  tone={"income"}
                  value={props.projectedIncomeCents}
                />
              ) : null}
              {props.projectedExpenseCents ? (
                <AmountText
                  currency={props.currency ?? DEFAULT_CURRENCY}
                  size={"caption"}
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

export default MonthSummary;
