import { router } from "expo-router";

import { Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useReviewsSummary from "@screens/Investment/hooks/useReviewsSummary";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

// Spec 141 FR 22: "Reviews · 3 to review · 2 overdue · Reviewed longest ago: HGLG11 (181 days)". Hidden while reviews
// are off for the selected owner(s); it opens the section.
function ReviewsCard() {
  const { t } = useTranslation();
  const [ownerFilter] = useInvestmentOwnerFilter();
  const { summary } = useReviewsSummary(
    ownerFilter === ALL_OWNERS ? undefined : ownerFilter,
  );

  if (!summary) {
    return null;
  }

  const { counts, longestAgo } = summary;

  return (
    <Card
      onPress={() => router.push("/investments/reviews" as never)}
      testID={reviewsTestIds.overviewCard}
    >
      <Text.BodyStrong
        tone="secondary"
        value={t("investment.reviews.overview.title")}
      />
      <Text.Body
        value={t("investment.reviews.overview.summary", {
          count: counts.overdue + counts.dueToday,
          overdue: counts.overdue,
        })}
      />
      {longestAgo ? (
        <Text.Caption
          tone="secondary"
          value={t("investment.reviews.overview.longest", {
            days: longestAgo.days,
            name: longestAgo.ticker ?? longestAgo.name,
          })}
        />
      ) : null}
    </Card>
  );
}

export default ReviewsCard;
