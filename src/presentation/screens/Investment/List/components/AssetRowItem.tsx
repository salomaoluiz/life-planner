import { StyleSheet, View } from "react-native";

import { Badge, Text, Tooltip, Touchable, useDensity } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { chipsOf } from "@screens/Investment/FixedIncome/models/fixedIncome";
import useReviewsSummary from "@screens/Investment/hooks/useReviewsSummary";
import {
  AssetRow,
  figuresOf,
  labelOf,
} from "@screens/Investment/models/assetList";
import {
  formatDay,
  formatMoney,
  formatPercent,
  formatQuantity,
  formatResult,
  formatUnitPrice,
  resultTone,
} from "@screens/Investment/models/format";
import { rowBadge, todayChange } from "@screens/Investment/models/quoteInfo";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";
import investmentTestIds from "@screens/Investment/testIds";

import { COLUMN_FLEX } from "../constants";
import { BlockSide } from "./AssetClassBlock";

interface Props {
  onPress: (id: string) => void;
  row: AssetRow;
  // The owner tag shows only with the "All" filter.
  showOwner: boolean;
}

const ROW_HEIGHT = 60;

// Wide: one table row of four columns (main value + secondary detail per cell, class-specific); compact: the phone
// row of three lines, inside the block card.
function AssetRowItem({ onPress, row, showOwner }: Props) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const compact = useDensity().density === "compact";
  const { asset } = row;
  const { position } = asset;
  const { dueIds } = useReviewsSummary();
  const figures = figuresOf(asset);
  const label = labelOf(asset);
  const isFixedIncome = asset.assetClass === InvestmentAssetClass.FIXED_INCOME;
  const isListed =
    asset.assetClass === InvestmentAssetClass.BR_STOCK ||
    asset.assetClass === InvestmentAssetClass.BR_REIT;
  const testID = `${investmentTestIds.list.row}-${asset.id}`;

  function money(cents: number, currency: CurrencyCode = "BRL") {
    return formatMoney(cents, currency, localeTag);
  }
  function date(day: string) {
    return formatDay(day, localeTag);
  }
  const ownerText =
    row.ownerLabel === "personal"
      ? t("financial.common.personal")
      : row.ownerLabel.family;
  const change = todayChange(asset);
  const todayText =
    change === null
      ? null
      : t("investment.list.today", {
          change: formatPercent(change, localeTag),
        });
  const badge = rowBadge(asset, new Date());
  const badgeText = badgeTextOf(badge, t, localeTag);
  const valueText = figures.value === null ? "—" : money(figures.value);
  const resultTonal = resultTone(figures.result);
  const resultPill =
    figures.resultPercent === null
      ? null
      : formatPercent(figures.resultPercent, localeTag);
  const resultAmount =
    figures.result === null
      ? null
      : formatResult(figures.result, "BRL", localeTag);
  const price = position.currentUnitPrice
    ? `× ${formatUnitPrice(position.currentUnitPrice, asset.currency, localeTag)}`
    : null;
  const quantity = isListed
    ? t(pluralKey("investment.list.units", Number(position.quantity)), {
        count: formatQuantity(position.quantity, localeTag),
      })
    : formatQuantity(position.quantity, localeTag);
  const usdValue =
    asset.currency === "USD" && position.currentValue !== null
      ? money(position.currentValue, "USD")
      : null;
  const fixedIncome = asset.fixedIncome;
  const chips = fixedIncome ? chipsOf(fixedIncome, date) : [];
  const liquidityChip = chips[1];
  const liquidityText = liquidityChip
    ? t(liquidityChip.key, liquidityChip.params)
    : null;
  const maturityText = fixedIncome
    ? t("investment.list.maturesOn", { date: date(fixedIncome.maturityDate) })
    : null;
  const a11yLabel = t("investment.list.rowLabel", {
    name: label,
    result: resultPill ?? t("investment.position.noValue"),
    value: valueText,
  });
  const chipLine =
    isFixedIncome && liquidityChip ? (
      <View testID={`${investmentTestIds.list.fixedIncomeChips}-${asset.id}`}>
        <Badge
          label={liquidityText ?? ""}
          tone={
            liquidityChip.tone === "default" ? "neutral" : liquidityChip.tone
          }
        />
      </View>
    ) : null;
  const nameLine = asset.ticker ? (
    <Tooltip content={<Text.Body value={asset.name} />}>
      <Text.Caption numberOfLines={1} tone="secondary" value={asset.name} />
    </Tooltip>
  ) : null;
  const statusBadge = badgeText ? (
    <Badge
      label={badgeText}
      testID={`${testID}-badge`}
      tone={badge?.kind === "manual" ? "neutral" : "warning"}
    />
  ) : null;
  const ownerBadge = showOwner ? <Badge label={ownerText} /> : null;
  // Spec 141 FR 23: a due or overdue review shows as a small chip, no new column.
  const reviewChip = dueIds.has(asset.id) ? (
    <Badge
      label={t("investment.reviews.chip")}
      testID={reviewsTestIds.chip(asset.id)}
      tone="expense"
    />
  ) : null;
  const resultPillNode =
    resultPill === null ? (
      <Text.Caption tone="secondary" value={t("investment.position.noValue")} />
    ) : (
      <Badge
        label={resultPill}
        tone={resultTonal === "secondary" ? "neutral" : resultTonal}
      />
    );

  if (compact) {
    const detail = isFixedIncome
      ? [maturityText, liquidityText]
      : [
          usdValue,
          [quantity, price].filter(Boolean).join(" "),
          todayText,
          showOwner ? ownerText : null,
        ];

    return (
      <BlockSide divider>
        <Touchable
          accessibilityLabel={a11yLabel}
          accessibilityRole="button"
          minTouchTarget={false}
          onPress={() => onPress(asset.id)}
          style={{
            gap: spacing.xxs,
            minHeight: 44,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          }}
          testID={testID}
        >
          <View style={styles.between}>
            <View style={[styles.line, { flex: 1 }]}>
              <Text.BodyStrong numberOfLines={1} value={label} />
              {statusBadge}
              {reviewChip}
            </View>
            <Text.BodyStrong tabular value={valueText} />
          </View>
          <View style={styles.between}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text.Caption
                numberOfLines={1}
                tone="secondary"
                value={asset.ticker ? asset.name : (liquidityText ?? "")}
              />
            </View>
            {resultPillNode}
          </View>
          <Text.Caption
            numberOfLines={1}
            tabular
            tone="secondary"
            value={detail.filter(Boolean).join(" · ")}
          />
        </Touchable>
      </BlockSide>
    );
  }

  const [colAsset, colPosition, colValue, colResult] = COLUMN_FLEX;

  function columnStyle(flex: number, end: boolean) {
    return {
      alignItems: end ? ("flex-end" as const) : ("stretch" as const),
      flex,
      gap: spacing.xxs,
      minWidth: 0,
    };
  }

  return (
    <BlockSide divider>
      <Touchable
        accessibilityLabel={a11yLabel}
        accessibilityRole="button"
        minTouchTarget={false}
        onPress={() => onPress(asset.id)}
        style={{
          alignItems: "center",
          flexDirection: "row",
          gap: spacing.md,
          height: ROW_HEIGHT,
          paddingHorizontal: spacing.md,
        }}
        testID={testID}
      >
        <View style={columnStyle(colAsset, false)}>
          <View style={styles.line}>
            <Text.BodyStrong numberOfLines={1} value={label} />
            {ownerBadge}
            {statusBadge}
            {reviewChip}
          </View>
          {chipLine ?? nameLine}
        </View>
        <View style={columnStyle(colPosition, true)}>
          <Text.Body
            numberOfLines={1}
            tabular
            value={isFixedIncome ? money(position.cost) : quantity}
          />
          <Text.Caption
            numberOfLines={1}
            tabular
            tone="secondary"
            value={isFixedIncome ? (maturityText ?? "") : (price ?? "")}
          />
        </View>
        <View style={columnStyle(colValue, true)}>
          <Text.BodyStrong numberOfLines={1} tabular value={valueText} />
          <Text.Caption
            numberOfLines={1}
            tabular
            tone={
              change === null || isFixedIncome
                ? "secondary"
                : resultTone(change)
            }
            value={
              isFixedIncome
                ? (liquidityText ?? "")
                : [usdValue, todayText].filter(Boolean).join(" · ")
            }
          />
        </View>
        <View style={columnStyle(colResult, true)}>
          {resultPillNode}
          <Text.Caption
            numberOfLines={1}
            tabular
            tone={resultTonal}
            value={resultAmount ?? ""}
          />
        </View>
      </Touchable>
    </BlockSide>
  );
}

// Spec 140 FR 14: "Quote from 27/11", "Manual on 11/11", "No quote".
function badgeTextOf(
  badge: ReturnType<typeof rowBadge>,
  t: ReturnType<typeof useTranslation>["t"],
  localeTag: string,
): null | string {
  if (!badge) {
    return null;
  }
  if (badge.kind === "unavailable") {
    return t("investment.list.badge.unavailable");
  }

  return t(`investment.list.badge.${badge.kind}`, {
    date: new Intl.DateTimeFormat(localeTag, {
      day: "2-digit",
      month: "2-digit",
      timeZone: "UTC",
    }).format(new Date(`${badge.date}T00:00:00Z`)),
  });
}

const styles = StyleSheet.create({
  between: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  line: { alignItems: "center", flexDirection: "row", gap: 6, minWidth: 0 },
});

export default AssetRowItem;
