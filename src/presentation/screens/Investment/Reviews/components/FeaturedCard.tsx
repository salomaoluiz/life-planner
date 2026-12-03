import { View } from "react-native";

import { Badge, Button, Card, ColorDot, Text } from "@components";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatShare,
} from "@screens/Investment/models/format";

import { ReviewsVM } from "../hooks";
import { daysBetween } from "../models/reviewsModel";
import useStyles from "../styles";
import reviewsTestIds from "../testIds";

// Spec 141 FR 18: the asset reviewed longest ago, in detail, even when it is not due yet.
function FeaturedCard(props: { vm: ReviewsVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { isDark } = useTheme();
  const palette = investmentClassPalette[isDark ? "dark" : "light"];
  const featured = vm.featured;

  if (!featured) {
    return null;
  }

  const currency = featured.asset.currency as CurrencyCode;
  const last = featured.lastReview;
  const since = featured.sinceLastReview;
  const badge = vm.badge;
  const rows: { label: string; text: string }[] = [];

  if (last) {
    const snap = last.snapshot;

    rows.push(
      {
        label: t("investment.reviews.sinceRows.quantity"),
        text: `${snap.quantity ? formatQuantity(snap.quantity, localeTag) : "—"} → ${featured.now.quantity ? formatQuantity(featured.now.quantity, localeTag) : "—"}`,
      },
      {
        label: t("investment.reviews.sinceRows.price"),
        text: `${snap.unitPriceCents === null ? "—" : formatMoney(snap.unitPriceCents, currency, localeTag)} → ${featured.now.unitPriceCents === null ? "—" : formatMoney(featured.now.unitPriceCents, currency, localeTag)}`,
      },
      {
        label: t("investment.reviews.sinceRows.value"),
        text: `${formatMoney(snap.currentValueCents, "BRL", localeTag)} → ${formatMoney(featured.now.currentValueCents, "BRL", localeTag)}`,
      },
      {
        label: t("investment.reviews.sinceRows.score"),
        text: `${snap.score ?? "—"} → ${featured.now.score ?? "—"}`,
      },
    );
    if (since) {
      rows.push({
        label: t("investment.reviews.sinceRows.incomes"),
        text: formatMoney(since.incomesReceivedCents, "BRL", localeTag),
      });

      const operations = Object.entries(since.operations)
        .map(([type, count]) => `${count}× ${type}`)
        .join(", ");

      rows.push({
        label: t("investment.reviews.sinceRows.operations"),
        text: operations || "—",
      });
    }
  }

  return (
    <View style={styles.featured}>
      <Card testID={reviewsTestIds.featured}>
        <View style={styles.blocks}>
          <View style={styles.head}>
            <View style={styles.group}>
              <Text.Overline
                tone="secondary"
                value={t("investment.reviews.featured.title")}
              />
              <View style={styles.headTitle}>
                <ColorDot color={palette[featured.asset.assetClass]} />
                <Text.Title
                  value={featured.asset.ticker ?? featured.asset.name}
                />
                <Text.Caption
                  tone="secondary"
                  value={t(
                    `investment.classGroup.${featured.asset.assetClass}`,
                  )}
                />
              </View>
            </View>
            {badge ? (
              <Badge
                label={t(badge.key, { count: badge.count })}
                testID={reviewsTestIds.badge}
                tone={badge.tone}
              />
            ) : null}
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.value")}
              />
              <Text.BodyStrong
                value={formatMoney(
                  featured.now.currentValueCents,
                  "BRL",
                  localeTag,
                )}
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.result")}
              />
              <Text.BodyStrong
                value={percentOf(featured.now.resultBp, localeTag)}
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.portfolio")}
              />
              <Text.BodyStrong
                value={percentOf(featured.now.portfolioBp, localeTag)}
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.score")}
              />
              <Text.BodyStrong value={String(featured.now.score ?? "—")} />
            </View>
          </View>

          {last ? (
            <View style={styles.sinceRows}>
              <Text.BodyStrong
                value={t("investment.reviews.since", {
                  count: Math.max(0, daysBetween(last.reviewedOn, vm.today)),
                  date: formatDay(last.reviewedOn, localeTag),
                })}
              />
              {rows.map((row) => (
                <View key={row.label} style={styles.sinceRow}>
                  <Text.Body tone="secondary" value={row.label} />
                  <Text.Body value={row.text} />
                </View>
              ))}
              {last.note ? (
                <Card variant="raised">
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.reviews.lastNote", {
                      name: last.byName,
                    })}
                  />
                  <Text.Body value={last.note} />
                </Card>
              ) : null}
            </View>
          ) : (
            <Badge label={t("investment.reviews.badge.never")} tone="neutral" />
          )}

          <View style={styles.actions}>
            <Button.Primary
              icon="check"
              label={t("investment.reviews.markReviewed")}
              onPress={() => vm.onReview(featured.asset.id)}
              testID={reviewsTestIds.markReviewed}
            />
            <Button.Secondary
              label={t("investment.reviews.postpone")}
              onPress={() => vm.onPostpone(featured.asset.id)}
              testID={reviewsTestIds.postpone}
            />
            <Button.Ghost
              label={t("investment.reviews.openAsset")}
              onPress={() => vm.onOpenAsset(featured.asset.id)}
              testID={reviewsTestIds.openAsset}
            />
          </View>
        </View>
      </Card>
    </View>
  );
}

function percentOf(bp: null | number, localeTag: string): string {
  return bp === null ? "—" : formatShare(bp / 10000, localeTag);
}

export default FeaturedCard;
