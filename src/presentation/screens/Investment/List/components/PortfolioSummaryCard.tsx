import { View } from "react-native";

import { AllocationBar, Badge, Card, IconButton, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import {
  ClassTotal,
  PortfolioSummary,
} from "@screens/Investment/models/assetList";
import {
  formatMoney,
  formatPercent,
  formatResult,
  formatShare,
  formatTime,
  resultTone,
} from "@screens/Investment/models/format";
import investmentTestIds from "@screens/Investment/testIds";

import useClassPalette from "../hooks/useClassPalette";

interface Props {
  activeClass: InvestmentAssetClass | null;
  // The Archived tab shows only the total and the cost.
  archived: boolean;
  onClassPress: (assetClass: InvestmentAssetClass) => void;
  quotes: {
    disabled: boolean;
    onRefresh: () => void;
    refreshing: boolean;
    secondsLeft: number;
    show: boolean;
    time: null | string;
  };
  summary: PortfolioSummary;
  totals: ClassTotal[];
}

// Spec 140 FR 3: the portfolio in one glance (BRL total, result, cost), the quotes line with the refresh action and
// the allocation bar that filters the list by class.
function PortfolioSummaryCard({
  activeClass,
  archived,
  onClassPress,
  quotes,
  summary,
  totals,
}: Props) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const palette = useClassPalette();
  const tone = resultTone(summary.result);

  return (
    <Card testID={investmentTestIds.list.summary}>
      <View style={{ gap: spacing.sm }}>
        <View
          style={{
            alignItems: "flex-start",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ gap: spacing.xxs }}>
            <Text.Caption
              tone="secondary"
              value={t("investment.list.summary.total")}
            />
            <Text.Title
              tabular
              testID={investmentTestIds.list.summaryTotal}
              value={formatMoney(summary.current, "BRL", localeTag)}
            />
          </View>
          {!archived && quotes.show ? (
            <IconButton
              accessibilityLabel={t("investment.list.summary.refresh")}
              disabled={quotes.disabled}
              name="refresh"
              onPress={quotes.onRefresh}
              testID={investmentTestIds.list.refreshQuotes}
            />
          ) : null}
        </View>
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            flexWrap: "wrap",
            gap: spacing.sm,
          }}
          testID={investmentTestIds.list.summaryResult}
        >
          {summary.resultPercent === null ? null : (
            <Badge
              label={formatPercent(summary.resultPercent, localeTag)}
              tone={tone === "secondary" ? "neutral" : tone}
            />
          )}
          {summary.hasValue ? (
            <Text.BodyStrong
              tabular
              tone={tone}
              value={formatResult(summary.result, "BRL", localeTag)}
            />
          ) : null}
          <Text.Caption
            tabular
            tone="secondary"
            value={`${t("investment.list.summary.cost")} ${formatMoney(summary.cost, "BRL", localeTag)}`}
          />
        </View>
        {archived ? null : (
          <>
            <AllocationBar
              accessibilityLabel={t("investment.list.summary.allocation")}
              activeId={activeClass}
              chipTestID={investmentTestIds.list.allocationChip}
              onSegmentPress={(id) => onClassPress(id as InvestmentAssetClass)}
              segments={totals.map((total) => ({
                id: total.assetClass,
                label: `${t(`investment.classGroup.${total.assetClass}`)} ${formatShare(total.share, localeTag)}`,
                share: total.share,
                tint: palette[total.assetClass],
              }))}
              testID={investmentTestIds.list.allocationBar}
            />
            {quotes.show && quotes.time ? (
              <Text.Caption
                testID={investmentTestIds.list.quotesInfo}
                tone="secondary"
                value={t("investment.list.summary.quotes", {
                  time: formatTime(quotes.time, localeTag),
                })}
              />
            ) : null}
            {quotes.secondsLeft > 0 ? (
              <Text.Caption
                accessibilityLiveRegion="polite"
                testID={investmentTestIds.list.refreshCountdown}
                tone="secondary"
                value={t("investment.quote.availableIn", {
                  seconds: quotes.secondsLeft,
                })}
              />
            ) : null}
          </>
        )}
      </View>
    </Card>
  );
}

export default PortfolioSummaryCard;
