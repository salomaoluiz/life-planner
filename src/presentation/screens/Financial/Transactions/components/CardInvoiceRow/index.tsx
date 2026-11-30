import { memo } from "react";
import { View } from "react-native";

import {
  AmountText,
  Badge,
  Button,
  Card,
  Icon,
  IconTile,
  ListItem,
  Text,
  Touchable,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { installmentTitle } from "@screens/Financial/models/installments";
import InvoiceEntries from "@screens/Financial/Transactions/components/InvoiceEntries";
import NoteIcon from "@screens/Financial/Transactions/components/NoteIcon";
import PendingChip from "@screens/Financial/Transactions/components/PendingChip";
import UpdatingTotal from "@screens/Financial/Transactions/components/UpdatingTotal";
import CardInvoiceUIModel, {
  InvoicePurchaseUIModel,
} from "@screens/Financial/Transactions/models/CardInvoiceUIModel";
import { getDateTimeFormat } from "@screens/Financial/Transactions/models/formatters";
import TransactionUIModel from "@screens/Financial/Transactions/models/TransactionUIModel";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import useStyles from "./styles";

interface Props {
  expanded: boolean;
  invoice: CardInvoiceUIModel;
  onOpen: (invoice: CardInvoiceUIModel) => void;
  onProjectedPress?: (item: TransactionUIModel) => void;
  onPurchasePress: (id: string) => void;
  // Spec 130 FR 10: the split form, with the tapped part named.
  onSplitEdit: (splitId: string, partId?: string) => void;
  // Spec 096 FR 5 / fix-2: Efetivar a stored projected purchase right from the list.
  onStoredProjectedConfirm?: (
    invoice: CardInvoiceUIModel,
    purchase: InvoicePurchaseUIModel,
  ) => void;
  onToggle: (id: string) => void;
  // Spec 061: a change is still being saved; the invoice total is the old one.
  updating?: boolean;
}

// One card invoice as a grouped line of the day list: tap to expand its purchases (spec 029 FR 24).
const INVOICE_SPLIT_IDS = {
  edit: transactionsTestIds.invoiceSplitEdit,
  part: transactionsTestIds.invoiceSplitPart,
  row: transactionsTestIds.invoiceSplitRow,
  toggle: transactionsTestIds.invoiceSplitToggle,
};

function CardInvoiceRow(props: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { expanded, invoice } = props;
  const month = getDateTimeFormat(localeTag, { month: "long" }).format(
    invoice.referenceMonthDate,
  );
  const title = invoice.lastDigits
    ? `${invoice.cardTitle} ••${invoice.lastDigits}`
    : invoice.cardTitle;

  return (
    <Card padding="sm" testID={transactionsTestIds.cardInvoiceRow}>
      <Touchable
        accessibilityLabel={title}
        accessibilityRole="button"
        onPress={() => props.onToggle(invoice.id)}
        testID={transactionsTestIds.cardInvoiceToggle}
      >
        <View style={styles.header}>
          <IconTile color={invoice.cardColor} name="credit-card-outline" />
          <View style={styles.headerText}>
            <Text.BodyStrong
              numberOfLines={1}
              testID={transactionsTestIds.cardInvoiceTitle}
              value={title}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.transactions.cardInvoice.title", { month })}
            />
            {invoice.isPartlyMatched ? (
              <Text.Caption
                testID={transactionsTestIds.cardInvoiceMatch}
                tone="secondary"
                value={t("financial.transactions.filters.invoiceMatch", {
                  amount: formatAmount(
                    invoice.invoiceTotalCents,
                    localeTag,
                    invoice.currency,
                  ),
                  matched: invoice.matchedCount,
                  total: invoice.purchaseCount,
                })}
              />
            ) : null}
            {invoice.plusProjectedCents > 0 ? (
              <Text.Caption
                testID={transactionsTestIds.cardInvoiceIncludesProjected}
                tone="secondary"
                value={t("financial.projected.list.plusProjected", {
                  value: formatAmount(
                    invoice.plusProjectedCents,
                    localeTag,
                    invoice.currency,
                  ),
                })}
              />
            ) : null}
            <View style={styles.badges}>
              <Badge
                label={t(
                  `financial.cards.invoice.status.${invoice.status}` as TranslationKeys,
                )}
                testID={transactionsTestIds.cardInvoiceStatus}
                tone={invoice.status === "PAID" ? "income" : "accent"}
              />
              {invoice.paymentAfterDue ? (
                <Badge
                  label={t("financial.cards.invoice.paymentAfterDue")}
                  tone="warning"
                />
              ) : null}
            </View>
            {invoice.status === "PAID" ? (
              <Text.Caption
                testID={transactionsTestIds.cardInvoicePaidInfo}
                tone="secondary"
                value={
                  invoice.paidExternal || !invoice.paidAccountName
                    ? t("financial.transactions.cardInvoice.paidExternal")
                    : t("financial.transactions.cardInvoice.paidWith", {
                        account: invoice.paidAccountName,
                      })
                }
              />
            ) : null}
          </View>
          <UpdatingTotal updating={props.updating}>
            <AmountText
              currency={invoice.currency}
              testID={transactionsTestIds.cardInvoiceAmount}
              type="EXPENSE"
              value={invoice.effectiveCents}
            />
          </UpdatingTotal>
          <Icon name={expanded ? "chevron-up" : "chevron-down"} size={20} />
        </View>
      </Touchable>
      {expanded ? (
        <View style={styles.purchases}>
          <InvoiceEntries
            currency={invoice.currency}
            entries={invoice.entries}
            formatDate={(date) => formatShortDate(date, localeTag)}
            ids={INVOICE_SPLIT_IDS}
            onSplitEdit={props.onSplitEdit}
            renderPurchase={(purchase) => (
              <ListItem
                inset
                key={purchase.id}
                leading={
                  <IconTile
                    color={purchase.categoryColor}
                    name={purchase.categoryIcon}
                  />
                }
                onPress={() => {
                  if (!purchase.pendingState) {
                    props.onPurchasePress(purchase.id);
                  }
                }}
                strikethrough={purchase.pendingState === "deleting"}
                subtitle={`${purchase.categoryName} · ${formatShortDate(purchase.date, localeTag)}`}
                testID={transactionsTestIds.cardInvoicePurchase}
                title={installmentTitle(
                  purchase.description,
                  purchase.installment,
                  (params) => t("financial.installment.label", params),
                )}
                trailing={
                  <View style={styles.purchaseTrailing}>
                    {purchase.pendingState ? (
                      <PendingChip state={purchase.pendingState} />
                    ) : null}
                    {purchase.notes ? <NoteIcon note={purchase.notes} /> : null}
                    <AmountText
                      currency={invoice.currency}
                      strikethrough={purchase.pendingState === "deleting"}
                      type="EXPENSE"
                      value={purchase.amountCents}
                    />
                  </View>
                }
              />
            )}
          />
          {invoice.projectedPurchases.map((purchase) => (
            <ListItem
              inset
              key={purchase.id}
              leading={
                <IconTile
                  color={purchase.categoryColor}
                  name={purchase.categoryIcon}
                />
              }
              meta={
                <Badge label={t("financial.projected.chip")} tone="accent" />
              }
              onPress={() => {
                if (!purchase.pendingState) {
                  props.onPurchasePress(purchase.id);
                }
              }}
              strikethrough={purchase.pendingState === "deleting"}
              subtitle={`${purchase.categoryName} · ${formatShortDate(purchase.date, localeTag)}`}
              testID={transactionsTestIds.cardInvoiceStoredProjectedPurchase}
              title={installmentTitle(
                purchase.description,
                purchase.installment,
                (params) => t("financial.installment.label", params),
              )}
              trailing={
                <View style={styles.storedProjectedTrailing}>
                  <View style={styles.purchaseTrailing}>
                    {purchase.pendingState ? (
                      <PendingChip state={purchase.pendingState} />
                    ) : null}
                    {purchase.notes ? <NoteIcon note={purchase.notes} /> : null}
                    <AmountText
                      currency={invoice.currency}
                      strikethrough={purchase.pendingState === "deleting"}
                      type="EXPENSE"
                      value={purchase.amountCents}
                    />
                  </View>
                  <Button.Secondary
                    label={t("financial.projected.confirm.action")}
                    onPress={() =>
                      props.onStoredProjectedConfirm?.(invoice, purchase)
                    }
                    testID={
                      transactionsTestIds.cardInvoiceStoredProjectedConfirm
                    }
                  />
                </View>
              }
            />
          ))}
          {invoice.projectedItems.map((item) => (
            <ListItem
              inset
              key={item.id}
              leading={
                <IconTile color={item.categoryColor} name={item.categoryIcon} />
              }
              meta={
                <Badge
                  label={t("financial.recurrence.projected")}
                  tone="accent"
                />
              }
              onPress={() => props.onProjectedPress?.(item)}
              strikethrough={item.pendingState === "deleting"}
              subtitle={`${item.categoryName} · ${formatShortDate(item.date, localeTag)}`}
              testID={transactionsTestIds.cardInvoiceProjectedPurchase}
              title={
                item.counter
                  ? `${item.description} ${item.counter}`
                  : item.description
              }
              trailing={
                <View style={styles.purchaseTrailing}>
                  {item.notes ? <NoteIcon note={item.notes} /> : null}
                  <AmountText
                    currency={invoice.currency}
                    type="EXPENSE"
                    value={item.amountCents}
                  />
                </View>
              }
            />
          ))}
          {invoice.canOpen ? (
            <Button.Secondary
              fullWidth
              label={t("financial.transactions.cardInvoice.open")}
              onPress={() => props.onOpen(invoice)}
              testID={transactionsTestIds.cardInvoiceOpen}
            />
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

function formatShortDate(date: Date, localeTag: string) {
  return new Intl.DateTimeFormat(localeTag, {
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

export default memo(CardInvoiceRow);
