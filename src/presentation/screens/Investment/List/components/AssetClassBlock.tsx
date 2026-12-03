import { View } from "react-native";

import { Badge, CardSlice, ColorDot, Icon, Text, Touchable } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { ClassTotal } from "@screens/Investment/models/assetList";
import {
  formatMoney,
  formatPercent,
  formatResult,
  formatShare,
  resultTone,
} from "@screens/Investment/models/format";
import investmentTestIds from "@screens/Investment/testIds";

import { COLUMN_FLEX } from "../constants";
import useClassPalette from "../hooks/useClassPalette";

type ColumnKey =
  | "asset"
  | "currentValue"
  | "invested"
  | "manualValue"
  | "net"
  | "position"
  | "result"
  | "resultBrl"
  | "title";

interface HeaderProps {
  assetClass: InvestmentAssetClass;
  matched: number;
  onToggle: (assetClass: InvestmentAssetClass) => void;
  open: boolean;
  total: ClassTotal;
}

type Translate = ReturnType<typeof useTranslation>["t"];

// Spec 140 FR 7-8: the card of a class is drawn by its list entries (header, column header, rows, footer); each piece
// is a slice of the card, so a closed block is one rounded header.
function BlockFooter() {
  const { spacing } = useKitTheme();

  return (
    <View style={{ marginBottom: spacing.md }}>
      <CardSlice edge="bottom">
        <View style={{ height: spacing.sm }} />
      </CardSlice>
    </View>
  );
}

function BlockHeader({
  assetClass,
  matched,
  onToggle,
  open,
  total,
}: HeaderProps) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const palette = useClassPalette();
  const tone = resultTone(total.result);
  const name = t(`investment.classGroup.${assetClass}`);

  return (
    <View style={open ? undefined : { marginBottom: spacing.md }}>
      <CardSlice
        edge={open ? "top" : "single"}
        testID={investmentTestIds.list.block(assetClass)}
      >
        <Touchable
          accessibilityLabel={name}
          accessibilityRole="button"
          expanded={open}
          onPress={() => onToggle(assetClass)}
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: spacing.sm,
            minHeight: 64,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          }}
          testID={investmentTestIds.list.blockToggle(assetClass)}
        >
          <Icon name={open ? "chevron-down" : "chevron-right"} size={20} />
          <ColorDot color={palette[assetClass]} />
          <View style={{ flex: 1, gap: spacing.xxs, minWidth: 0 }}>
            <Text.BodyStrong numberOfLines={1} value={name} />
            <Text.Caption
              numberOfLines={1}
              tone="secondary"
              value={subtitleOf(assetClass, total, matched, t)}
            />
          </View>
          <View style={{ alignItems: "flex-end", gap: spacing.xxs }}>
            <Text.BodyStrong
              tabular
              value={formatMoney(total.current, "BRL", localeTag)}
            />
            <Text.Caption
              tabular
              tone="secondary"
              value={t("investment.list.block.share", {
                share: formatShare(total.share, localeTag),
              })}
            />
          </View>
          <View style={{ alignItems: "flex-end", gap: spacing.xxs }}>
            {total.resultPercent === null ? null : (
              <Badge
                label={formatPercent(total.resultPercent, localeTag)}
                tone={tone === "secondary" ? "neutral" : tone}
              />
            )}
            <Text.Caption
              tabular
              tone={tone}
              value={formatResult(total.result, "BRL", localeTag)}
            />
          </View>
        </Touchable>
      </CardSlice>
    </View>
  );
}

// The column header (web/tablet) and the body of a row sit inside the card: only the side borders.
function BlockSide({
  children,
  divider,
}: {
  children: React.ReactNode;
  divider?: boolean;
}) {
  return (
    <CardSlice divider={divider} edge="middle">
      {children}
    </CardSlice>
  );
}

function columnKeysOf(assetClass: InvestmentAssetClass): ColumnKey[] {
  if (assetClass === InvestmentAssetClass.FIXED_INCOME) {
    return ["title", "invested", "net", "result"];
  }

  return [
    "asset",
    "position",
    assetClass === InvestmentAssetClass.PRIVATE
      ? "manualValue"
      : "currentValue",
    assetClass === InvestmentAssetClass.FOREIGN_STOCK ? "resultBrl" : "result",
  ];
}

// The labels depend on the class (FR 13).
function ColumnsHeader({ assetClass }: { assetClass: InvestmentAssetClass }) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const labels = columnKeysOf(assetClass);

  return (
    <BlockSide divider>
      <View
        style={{
          flexDirection: "row",
          gap: spacing.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
        }}
      >
        {labels.map((key, index) => (
          <View
            key={key}
            style={{
              alignItems: index === 0 ? "flex-start" : "flex-end",
              flex: COLUMN_FLEX[index],
              minWidth: 0,
            }}
          >
            <Text.Overline
              numberOfLines={1}
              tone="secondary"
              value={t(`investment.list.columns.${key}`)}
            />
          </View>
        ))}
      </View>
    </BlockSide>
  );
}

// The fixed income note is already inside its "titles" wording.
function noteOf(assetClass: InvestmentAssetClass, t: Translate): null | string {
  if (assetClass === InvestmentAssetClass.FOREIGN_STOCK) {
    return t("investment.list.block.foreignNote");
  }

  return assetClass === InvestmentAssetClass.PRIVATE
    ? t("investment.list.block.manualNote")
    : null;
}

function subtitleOf(
  assetClass: InvestmentAssetClass,
  total: ClassTotal,
  matched: number,
  t: Translate,
): string {
  const titles = assetClass === InvestmentAssetClass.FIXED_INCOME;
  const count =
    matched === total.count
      ? t(
          pluralKey(
            titles
              ? "investment.list.block.titles"
              : "investment.list.block.count",
            total.count,
          ),
          { count: total.count },
        )
      : t("investment.list.block.matched", {
          matched,
          total: total.count,
        });
  const note = noteOf(assetClass, t);

  return note ? `${count} · ${note}` : count;
}

export { BlockFooter, BlockHeader, BlockSide, ColumnsHeader };
