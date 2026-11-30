import { memo } from "react";
import { View } from "react-native";

import {
  AmountText,
  Badge,
  Button,
  Card,
  Icon,
  IconTile,
  Text,
  Touchable,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import useStyles from "./styles";

// What the line needs, whatever list builds it: the account list (`SplitUIModel`) or an invoice (`InvoiceSplitUIModel`).
export interface SplitLineModel {
  currency: CurrencyCode;
  description: string;
  id: string;
  // Every part is being deleted (spec 061): the line and its parts are struck.
  isDeleting: boolean;
  isExpense: boolean;
  // Parts that match a filter are fewer than the split has.
  isFiltered: boolean;
  matchedCount: number;
  othersCents: number;
  othersCount: number;
  partCount: number;
  parts: SplitLinePart[];
  // The amount of the line: the matching share when filtered, else the whole purchase.
  shownCents: number;
  stockPurchaseId?: string;
  // Under the chip when the split is not filtered: the account or the date.
  subtitle?: string;
  totalCents: number;
}

export interface SplitLinePart {
  amountCents: number;
  categoryColor?: string;
  categoryIcon?: string;
  categoryName: string;
  // Grey line: the own description, or the one of the split when the part has none.
  description: string;
  id: string;
  inherited: boolean;
  isAdjustment: boolean;
  tags: string[];
}

export interface SplitLineTestIds {
  amount?: string;
  chip?: string;
  delete?: string;
  edit: string;
  ofTotal?: string;
  others?: string;
  part: string;
  row: string;
  subtitle?: string;
  title?: string;
  toggle: string;
  total?: string;
  viewPurchase?: string;
}

interface Props {
  // Parts in two columns (web/tablet invoice screen); the footer spans both.
  columns?: 1 | 2;
  expanded: boolean;
  ids: SplitLineTestIds;
  onDelete?: (id: string) => void;
  onEdit: (id: string, partId?: string) => void;
  onOpenPurchase: (purchaseId: string) => void;
  onToggle: (id: string) => void;
  split: SplitLineModel;
  // `list`: its own card (account day list). `invoice`: a line inside the invoice, no card around it.
  variant: "invoice" | "list";
}

// Spec 119 FR 39-40 and 130 FR 7-14: one split as ONE line, like a card invoice: the chip "Dividida · N partes", the
// amount and a chevron. Tap expands the parts; with a filter the line shows the matching share and "de R$ total".
// The touch target is the line itself, so its focus and hover outline is the edge of the card (or of the invoice row).
function SplitLine(props: Props) {
  const { styles } = useStyles();
  const { colors, radius } = useKitTheme();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { columns = 1, expanded, ids, split, variant } = props;
  const currency = split.currency;
  const subtitle = split.isFiltered
    ? t("financial.split.matched", {
        count: split.partCount,
        matched: split.matchedCount,
      })
    : split.subtitle;
  const partStyle = columns === 2 ? styles.partColumn : styles.partFull;

  function money(cents: number) {
    return formatAmount(cents, localeTag, currency);
  }

  const header = (
    <Touchable
      accessibilityLabel={split.description}
      accessibilityRole="button"
      expanded={expanded}
      focusRadius={variant === "list" ? radius.lg : radius.md}
      onPress={() => props.onToggle(split.id)}
      testID={ids.toggle}
    >
      <View
        style={[styles.header, variant === "invoice" && styles.headerInvoice]}
      >
        <IconTile name="call-split" />
        <View style={styles.headerText}>
          <Text.BodyStrong
            numberOfLines={1}
            strikethrough={split.isDeleting}
            testID={ids.title}
            value={split.description}
          />
          <View style={styles.badges}>
            <Badge
              label={t("financial.split.chip", { count: split.partCount })}
              testID={ids.chip}
              tone="accent"
            />
            {subtitle ? (
              <Text.Caption
                testID={ids.subtitle}
                tone="secondary"
                value={subtitle}
              />
            ) : null}
          </View>
        </View>
        <View style={styles.amount}>
          <AmountText
            currency={currency}
            strikethrough={split.isDeleting}
            testID={ids.amount}
            type={split.isExpense ? "EXPENSE" : "INCOME"}
            value={split.shownCents}
          />
          {split.isFiltered ? (
            <Text.Caption
              testID={ids.ofTotal}
              tone="secondary"
              value={t("financial.split.ofTotal", {
                total: money(split.totalCents),
              })}
            />
          ) : null}
        </View>
        <Icon name={expanded ? "chevron-up" : "chevron-down"} size={20} />
      </View>
    </Touchable>
  );

  const body = expanded ? (
    <View style={styles.body}>
      <View style={styles.partsIndent}>
        <Card padding="sm" variant="raised">
          <View style={styles.parts}>
            {split.parts.map((part) => (
              <View key={part.id} style={partStyle}>
                <Touchable
                  accessibilityLabel={part.categoryName}
                  accessibilityRole="button"
                  onPress={() =>
                    split.stockPurchaseId
                      ? props.onOpenPurchase(split.stockPurchaseId)
                      : props.onEdit(split.id, part.id)
                  }
                  testID={ids.part}
                >
                  <View style={styles.part}>
                    <IconTile
                      color={part.isAdjustment ? undefined : part.categoryColor}
                      name={
                        part.isAdjustment
                          ? "percent-outline"
                          : (part.categoryIcon ?? "help-circle-outline")
                      }
                      size="sm"
                    />
                    <View style={styles.partText}>
                      <Text.BodyStrong
                        numberOfLines={1}
                        strikethrough={split.isDeleting}
                        value={
                          part.isAdjustment
                            ? t("financial.split.adjustment")
                            : part.categoryName
                        }
                      />
                      {part.description && !part.isAdjustment ? (
                        <Text.Caption
                          numberOfLines={1}
                          tone={part.inherited ? "secondary" : undefined}
                          value={part.description}
                        />
                      ) : null}
                      {part.tags.length > 0 ? (
                        <View style={styles.tags}>
                          {part.tags.map((tag) => (
                            <Badge key={tag} label={`#${tag}`} tone="neutral" />
                          ))}
                        </View>
                      ) : null}
                    </View>
                    <View style={styles.partAmount}>
                      <Text.BodyStrong
                        strikethrough={split.isDeleting}
                        tone={part.amountCents < 0 ? "income" : undefined}
                        value={`${part.amountCents < 0 ? "− " : ""}${money(
                          Math.abs(part.amountCents),
                        )}`}
                      />
                    </View>
                  </View>
                </Touchable>
              </View>
            ))}
            {split.othersCount > 0 ? (
              <View style={[styles.part, styles.partFull]}>
                <IconTile
                  color={colors.textSecondary}
                  name="dots-horizontal"
                  size="sm"
                />
                <View style={styles.partText}>
                  <Text.Caption
                    testID={ids.others}
                    tone="secondary"
                    value={t("financial.split.others", {
                      count: split.othersCount,
                    })}
                  />
                </View>
                <Text.Caption
                  tone="secondary"
                  value={money(split.othersCents)}
                />
              </View>
            ) : null}
            <View style={styles.footer}>
              <Text.Caption
                testID={ids.total}
                tone="secondary"
                value={t("financial.split.purchaseTotal", {
                  total: money(split.totalCents),
                })}
              />
              <View style={styles.actions}>
                {props.onDelete ? (
                  <Button.Secondary
                    label={t("financial.split.deleteGroup")}
                    onPress={() => props.onDelete?.(split.id)}
                    testID={ids.delete}
                    tone="expense"
                  />
                ) : null}
                {split.stockPurchaseId ? null : (
                  <Button.Secondary
                    label={t("financial.split.edit")}
                    onPress={() => props.onEdit(split.id)}
                    testID={ids.edit}
                  />
                )}
              </View>
            </View>
          </View>
        </Card>
      </View>
    </View>
  ) : null;

  const viewPurchase = split.stockPurchaseId ? (
    <Button.Ghost
      label={t("financial.split.fromPurchase")}
      onPress={() => props.onOpenPurchase(split.stockPurchaseId as string)}
      testID={ids.viewPurchase}
    />
  ) : null;

  if (variant === "list") {
    return (
      <Card padding="none" testID={ids.row}>
        {header}
        {viewPurchase}
        {body}
      </Card>
    );
  }

  return (
    <View testID={ids.row}>
      {header}
      {viewPurchase}
      {body}
    </View>
  );
}

export default memo(SplitLine);
