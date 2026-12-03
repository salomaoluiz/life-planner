import { View } from "react-native";

import { Button, Card, Section, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatShare,
} from "@screens/Investment/models/format";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import { useReviewsSectionViewModel } from "../hooks";

// Spec 141 FR 24 and the "Detalhe do ativo · seção Revisões" artboard.
function ReviewsSection(props: { asset: InvestmentAssetDetail }) {
  const vm = useReviewsSectionViewModel(props.asset);
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();

  if (!vm.visible) {
    return null;
  }

  const currency = props.asset.currency as CurrencyCode;

  return (
    <Section title={t("investment.reviews.detail.title")}>
      <Card testID={reviewsTestIds.detailBlock}>
        <View style={{ gap: spacing.md }}>
          <Text.Body
            tone="secondary"
            value={
              vm.nextReviewOn
                ? t("investment.reviews.detail.next", {
                    date: formatDay(vm.nextReviewOn, localeTag),
                  })
                : t("investment.reviews.detail.noNext")
            }
          />
          {vm.enabled && !vm.readOnly ? (
            <Button.Secondary
              label={t("investment.reviews.detail.reviewNow")}
              onPress={vm.onReviewNow}
              testID={reviewsTestIds.detailReviewNow}
            />
          ) : null}
          {vm.items.length === 0 ? (
            <Text.Caption
              tone="secondary"
              value={t("investment.reviews.detail.empty")}
            />
          ) : null}
          {vm.items.map((review) => (
            <View
              key={review.id}
              style={{ gap: spacing.xxs }}
              testID={reviewsTestIds.detailHistory(review.id)}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text.BodyStrong
                  value={formatDay(review.reviewedOn, localeTag)}
                />
                <Text.Caption tone="secondary" value={review.byName} />
              </View>
              <Text.Caption
                tone="secondary"
                value={[
                  review.snapshot.quantity
                    ? formatQuantity(review.snapshot.quantity, localeTag)
                    : null,
                  formatMoney(
                    review.snapshot.currentValueCents,
                    "BRL" as CurrencyCode,
                    localeTag,
                  ),
                  review.snapshot.resultBp === null
                    ? null
                    : formatShare(review.snapshot.resultBp / 10000, localeTag),
                  review.snapshot.unitPriceCents === null
                    ? null
                    : formatMoney(
                        review.snapshot.unitPriceCents,
                        currency,
                        localeTag,
                      ),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
              {review.note ? <Text.Body value={review.note} /> : null}
            </View>
          ))}
          {vm.canLoadMore ? (
            <Button.Ghost
              inline
              label={t("investment.reviews.detail.loadMore")}
              loading={vm.isLoadingMore}
              onPress={() => void vm.onLoadMore()}
              testID={reviewsTestIds.detailLoadMore}
            />
          ) : null}
        </View>
      </Card>
    </Section>
  );
}

export default ReviewsSection;
