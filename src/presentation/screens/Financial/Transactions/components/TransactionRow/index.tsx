import { memo } from "react";
import { Platform, View } from "react-native";

import {
  AmountText,
  Badge,
  Icon,
  IconButton,
  IconTile,
  ListItem,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import FinancingChip from "@screens/Financial/Transactions/components/FinancingChip";
import NoteIcon from "@screens/Financial/Transactions/components/NoteIcon";
import PendingChip from "@screens/Financial/Transactions/components/PendingChip";
import RoutineRowChip from "@screens/Financial/Transactions/components/RoutineRowChip";
import TripChip from "@screens/Financial/Transactions/components/TripChip";
import { rateText } from "@screens/Financial/Transactions/models/localAmount";
import TransactionUIModel from "@screens/Financial/Transactions/models/TransactionUIModel";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";
import { recurrenceLabel } from "@screens/Financial/utils/recurrenceLabel";

import useStyles from "./styles";

interface Props {
  item: TransactionUIModel;
  // A balance adjustment cannot be edited: its row opens the delete sheet instead of the form.
  onAdjustmentPress?: (item: TransactionUIModel) => void;
  // Spec 145 rule 18: the real BRL amount of an estimated trip expense.
  onConfirmAmount?: (item: TransactionUIModel) => void;
  // Spec 107: a locked income row opens the income modal; its check opens the receive modal.
  onIncomePress?: (item: TransactionUIModel) => void;
  onIncomeReceive?: (item: TransactionUIModel) => void;
  // Spec 102: an investment row opens its operation, not the transaction form.
  onInvestmentPress?: (item: TransactionUIModel) => void;
  onPay?: (item: TransactionUIModel) => void;
  onPress: (id: string) => void;
  onProjectedPress?: (item: TransactionUIModel) => void;
  // Spec 160: a settlement row is read only here; "Edit in the trip" opens its settlements.
  onSettlementPress?: (item: TransactionUIModel) => void;
  // Spec 098: a transfer row opens the transfer (both sides), not the single row.
  onTransferPress?: (item: TransactionUIModel) => void;
}

function sameRowProps(prev: Props, next: Props) {
  return (
    prev.onAdjustmentPress === next.onAdjustmentPress &&
    prev.onConfirmAmount === next.onConfirmAmount &&
    prev.onIncomePress === next.onIncomePress &&
    prev.onIncomeReceive === next.onIncomeReceive &&
    prev.onInvestmentPress === next.onInvestmentPress &&
    prev.onPay === next.onPay &&
    prev.onPress === next.onPress &&
    prev.onProjectedPress === next.onProjectedPress &&
    prev.onSettlementPress === next.onSettlementPress &&
    prev.onTransferPress === next.onTransferPress &&
    sameTransaction(prev.item, next.item)
  );
}

// The model is rebuilt on every refetch: rows compare what they show, so an unchanged row is not rendered again.
function sameTransaction(a: TransactionUIModel, b: TransactionUIModel) {
  if (a === b) {
    return true;
  }
  if (
    a.pendingState !== b.pendingState ||
    a.categoryColor !== b.categoryColor ||
    a.categoryIcon !== b.categoryIcon
  ) {
    return false;
  }
  const left = a.dto as unknown as Record<string, unknown>;
  const right = b.dto as unknown as Record<string, unknown>;
  const keys = Object.keys(left);

  return (
    keys.length === Object.keys(right).length &&
    keys.every(
      (key) =>
        Object.is(left[key], right[key]) ||
        (typeof left[key] === "object" &&
          JSON.stringify(left[key]) === JSON.stringify(right[key])),
    )
  );
}

const TRANSFER_ICON = "swap-horizontal";

// "Aporte em investimento · Conta Corretora": the system category name is translated from its key.
function investmentSubtitle(
  item: TransactionUIModel,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (item.isTripSettlement) {
    return [t("financial.transactions.tripSettlement"), item.accountName]
      .filter(Boolean)
      .join(" · ");
  }
  if (!item.isInvestment) {
    return undefined;
  }
  const category = t(
    item.dto.systemKey === "INVESTMENT_REDEMPTION"
      ? "investment.systemCategory.INVESTMENT_REDEMPTION"
      : "investment.systemCategory.INVESTMENT_CONTRIBUTION",
  );

  return [category, item.accountName].filter(Boolean).join(" · ");
}

// Spec 145 rule 16: "€ 38,50 × 6,1234" under the BRL amount of a local-currency row.
function localCaption(
  item: TransactionUIModel,
  t: ReturnType<typeof useTranslation>["t"],
  localeTag: string,
) {
  const local = item.dto.local;

  if (!local) {
    return null;
  }

  return (
    <Text.Caption
      testID={transactionsTestIds.rowLocal}
      tone="secondary"
      value={t("travel.expenses.originalRate", {
        amount: formatAmount(
          local.originalAmount,
          localeTag,
          local.originalCurrency as CurrencyCode,
        ),
        rate: rateText(local.fxRate, localeTag),
      })}
    />
  );
}

// "Compra ITSA4" / "Venda ITSA4": the stored description is the asset label; the verb comes from the category key.
function rowTitle(
  item: TransactionUIModel,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (item.isAdjustment) {
    return t("financial.transactions.adjustment");
  }
  if (item.isInvestment) {
    return `${t(
      item.dto.systemKey === "INVESTMENT_REDEMPTION"
        ? "investment.operation.SELL"
        : "investment.operation.BUY",
    )} ${item.description}`;
  }

  return item.counter
    ? `${item.description} ${item.counter}`
    : item.description;
}

function TransactionRow(props: Props) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();
  const { item } = props;

  const title = rowTitle(item, t);
  const baseSubtitle =
    transferSubtitle(item, t) ?? investmentSubtitle(item, t) ?? item.subtitle;
  const subtitle = item.frequency
    ? [baseSubtitle, recurrenceLabel(t, item.frequency)]
        .filter(Boolean)
        .join(" · ")
    : baseSubtitle;
  let rowTestID: string = transactionsTestIds.row;

  if (item.isAdjustment) {
    rowTestID = transactionsTestIds.adjustmentRow;
  } else if (item.isTripSettlement) {
    rowTestID = transactionsTestIds.rowSettlement;
  } else if (item.isInvestment) {
    rowTestID = transactionsTestIds.rowInvestment;
  } else if (item.isTransfer) {
    rowTestID = transactionsTestIds.rowTransfer;
  } else if (item.isProjected) {
    rowTestID = transactionsTestIds.rowProjected;
  } else if (item.isRecurring) {
    rowTestID = transactionsTestIds.rowRecurring;
  }

  const flags =
    item.isOverdue ||
    item.isProjected ||
    item.isRecurring ||
    item.dto.estimated ||
    item.isInvestmentIncome ? (
      <View style={styles.trailing}>
        {item.isRecurring ? (
          <Icon
            name={"repeat"}
            size={16}
            testID={transactionsTestIds.rowRepeat}
          />
        ) : null}
        {item.isInvestmentIncome ? (
          <Badge
            label={t("investment.income.linkedTag")}
            testID={transactionsTestIds.rowIncomeTag}
            tone={"income"}
          />
        ) : null}
        {item.dto.estimated ? (
          <Badge
            label={t("financial.estimated")}
            testID={transactionsTestIds.estimatedBadge}
            tone={"warning"}
          />
        ) : null}
        {item.isOverdue ? (
          <Badge
            label={t("financial.transactions.overdue")}
            testID={transactionsTestIds.rowOverdue}
            tone={"expense"}
          />
        ) : null}
        {item.isProjected ? (
          <Badge
            label={t("financial.recurrence.projected")}
            testID={transactionsTestIds.rowProjectedBadge}
            tone={"accent"}
          />
        ) : null}
      </View>
    ) : undefined;

  const row = (
    <ListItem
      inset
      leading={
        <IconTile
          color={item.categoryColor}
          name={
            item.transferSide === "OUT" || item.transferSide === "IN"
              ? TRANSFER_ICON
              : item.categoryIcon
          }
        />
      }
      meta={
        <>
          {item.pendingState && Platform.OS !== "web" ? (
            <PendingChip state={item.pendingState} />
          ) : (
            flags
          )}
          {item.dto.financing && item.dto.financingId ? (
            <FinancingChip
              icon={item.dto.financing.icon}
              id={item.dto.financingId}
              name={item.dto.financing.name}
            />
          ) : null}
          {item.dto.trip && item.dto.tripId ? (
            <TripChip
              icon={item.dto.trip.icon}
              id={item.dto.tripId}
              name={item.dto.trip.name}
            />
          ) : null}
          {item.dto.routine && item.dto.routineId ? (
            <RoutineRowChip
              date={item.dto.date}
              name={item.dto.routine.name}
              routineId={item.dto.routineId}
              rowId={item.id}
            />
          ) : null}
        </>
      }
      onPress={() => {
        // Spec 061 FR 8: a row with a running request cannot be opened.
        if (item.isPending) {
          return;
        }
        if (item.isAdjustment && props.onAdjustmentPress) {
          props.onAdjustmentPress(item);
        } else if (item.isTripSettlement && props.onSettlementPress) {
          props.onSettlementPress(item);
        } else if (item.isInvestmentIncome && props.onIncomePress) {
          props.onIncomePress(item);
        } else if (item.isInvestment && props.onInvestmentPress) {
          props.onInvestmentPress(item);
        } else if (item.isTransfer && props.onTransferPress) {
          props.onTransferPress(item);
        } else if (item.isProjected && props.onProjectedPress) {
          props.onProjectedPress(item);
        } else {
          props.onPress(item.id);
        }
      }}
      strikethrough={item.pendingState === "deleting"}
      subtitle={subtitle}
      testID={rowTestID}
      // The stored description is English text; the app shows its own translated label.
      title={title}
      trailing={
        <View style={styles.trailing}>
          {item.pendingState && Platform.OS === "web" ? (
            <PendingChip state={item.pendingState} />
          ) : null}
          {item.notes ? <NoteIcon note={item.notes} /> : null}
          <View style={styles.amountColumn}>
            <AmountText
              currency={item.currency}
              strikethrough={item.pendingState === "deleting"}
              type={item.amountType}
              value={item.amountCents}
            />
            {transferCaption(item, t)}
            {localCaption(item, t, localeTag)}
          </View>
          {item.dto.estimated && props.onConfirmAmount && !item.isPending ? (
            <IconButton
              accessibilityLabel={t("financial.confirmAmount.title")}
              name={"check-decagram-outline"}
              onPress={() => props.onConfirmAmount?.(item)}
              testID={transactionsTestIds.rowConfirmAmount}
              variant={"plain"}
            />
          ) : null}
          {item.isInvestmentIncome &&
          !item.dto.isProjected &&
          !item.dto.paid &&
          props.onIncomeReceive &&
          !item.isPending ? (
            <IconButton
              accessibilityLabel={t("financial.transactions.pay")}
              name={"check-circle-outline"}
              onPress={() => props.onIncomeReceive?.(item)}
              testID={transactionsTestIds.rowPay}
              variant={"plain"}
            />
          ) : null}
          {item.isTripSettlement &&
          props.onSettlementPress &&
          !item.isPending ? (
            <IconButton
              accessibilityLabel={t("financial.transactions.editInTrip")}
              name={"airplane"}
              onPress={() => props.onSettlementPress?.(item)}
              testID={transactionsTestIds.rowSettlementEdit}
              variant={"plain"}
            />
          ) : null}
          {item.canPay && props.onPay && !item.isPending ? (
            <IconButton
              accessibilityLabel={t("financial.transactions.pay")}
              name={"check-circle-outline"}
              onPress={() => props.onPay?.(item)}
              testID={transactionsTestIds.rowPay}
              variant={"plain"}
            />
          ) : null}
        </View>
      }
    />
  );

  if (item.isPending) {
    return <View style={styles.pending}>{row}</View>;
  }

  return item.isProjected ? <View style={styles.muted}>{row}</View> : row;
}

// Under the amount: "fora dos totais" (out row), the rate (in row between currencies) or the badge of an amount in that
// is still to be informed.
function transferCaption(
  item: TransactionUIModel,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (item.isTransferAmountPending) {
    return (
      <Badge
        label={t("financial.transfers.list.amountToInform")}
        testID={transactionsTestIds.rowTransferPending}
        tone={"warning"}
      />
    );
  }
  if (item.isInvestment) {
    return (
      <Text.Caption
        testID={transactionsTestIds.rowInvestmentOutside}
        tone="secondary"
        value={t("financial.transfers.list.outsideTotals")}
      />
    );
  }
  if (item.transferSide === "OUT") {
    return (
      <Text.Caption
        testID={transactionsTestIds.rowTransferOutside}
        tone="secondary"
        value={t("financial.transfers.list.outsideTotals")}
      />
    );
  }
  const rate = item.transferRate;

  return rate ? (
    <Text.Caption
      testID={transactionsTestIds.rowTransferRate}
      tone="secondary"
      value={t("financial.transfers.list.rate", {
        currency: rate.currency,
        perCurrency: rate.perCurrency,
        value: String(rate.value).replace(".", ","),
      })}
    />
  ) : null;
}

// "Transferência para X" on the out row, "Transferência de Y" on the in row; the other side of a transfer the caller
// cannot read is "Conta de outro dono" and a removed account is "Conta removida" (spec 098 FR 5).
function transferSubtitle(
  item: TransactionUIModel,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (item.transferSide !== "OUT" && item.transferSide !== "IN") {
    return undefined;
  }
  const name = item.isTransferReadOnly
    ? t("financial.transfers.list.counterpartHidden")
    : (item.dto.transferCounterpartName ??
      t("financial.transfers.list.removedAccount"));
  const text = t(
    item.transferSide === "OUT"
      ? "financial.transfers.list.to"
      : "financial.transfers.list.from",
    { name },
  );

  return [text, item.accountName].filter(Boolean).join(" · ");
}

export { sameTransaction };
export default memo(TransactionRow, sameRowProps);
