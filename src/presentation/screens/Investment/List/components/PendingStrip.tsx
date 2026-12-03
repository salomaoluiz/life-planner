import { View } from "react-native";

import { Button, Card, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { labelOf } from "@screens/Investment/models/assetList";
import { formatDay } from "@screens/Investment/models/format";
import investmentTestIds from "@screens/Investment/testIds";

interface Props {
  maturedAssets: InvestmentAsset[];
  onConfirmMaturity: (id: string) => void;
  onReviewSuggestions: () => void;
  readOnly: boolean;
  suggestionsCount: number;
}

// Spec 140 FR 4: income suggestions (107) and matured titles (105) in one strip; each kind opens its own flow. It
// replaces the suggestions card and the maturity cards. Nothing to show renders nothing.
function PendingStrip({
  maturedAssets,
  onConfirmMaturity,
  onReviewSuggestions,
  readOnly,
  suggestionsCount,
}: Props) {
  const { spacing } = useKitTheme();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const maturities = readOnly ? [] : maturedAssets;
  const kinds = (suggestionsCount > 0 ? 1 : 0) + maturities.length;

  if (kinds === 0) {
    return null;
  }

  const suggestions = (
    <View
      style={{
        alignItems: "center",
        flex: 1,
        flexDirection: "row",
        gap: spacing.sm,
      }}
      testID={investmentTestIds.list.pendingSuggestions}
    >
      <Text.Body
        numberOfLines={2}
        value={t(
          pluralKey("investment.list.pending.suggestions", suggestionsCount),
          {
            count: suggestionsCount,
          },
        )}
      />
      <Button.Ghost
        label={t("investment.list.pending.review")}
        onPress={onReviewSuggestions}
        testID={`${investmentTestIds.list.pendingSuggestions}-open`}
      />
    </View>
  );
  const rows = [
    ...(suggestionsCount > 0 ? [suggestions] : []),
    ...maturities.map((asset) => (
      <View
        key={asset.id}
        style={{
          alignItems: "center",
          flex: 1,
          flexDirection: "row",
          gap: spacing.sm,
        }}
        testID={investmentTestIds.list.pendingMaturity(asset.id)}
      >
        <Text.Body
          numberOfLines={2}
          value={t("investment.list.pending.maturity", {
            date: formatDay(asset.fixedIncome?.maturityDate ?? "", localeTag),
            name: labelOf(asset),
          })}
        />
        <Button.Ghost
          label={t("investment.list.pending.confirm")}
          onPress={() => onConfirmMaturity(asset.id)}
          testID={`${investmentTestIds.list.pendingMaturity(asset.id)}-confirm`}
        />
      </View>
    )),
  ];

  return (
    <Card accent testID={investmentTestIds.list.pending}>
      <View style={{ gap: spacing.xs }}>
        {kinds > 1 ? (
          <Text.BodyStrong value={t("investment.list.pending.title")} />
        ) : null}
        {rows.map((row, index) => (
          <View
            key={index}
            style={{
              alignItems: "center",
              flexDirection: "row",
              gap: spacing.sm,
            }}
          >
            {kinds === 1 ? (
              <Text.BodyStrong value={t("investment.list.pending.title")} />
            ) : null}
            {row}
          </View>
        ))}
      </View>
    </Card>
  );
}

export default PendingStrip;
