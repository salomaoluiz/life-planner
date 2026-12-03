import { View } from "react-native";

import { Card, DotTimeline, Text } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import { ReviewsVM } from "../hooks";
import { averageInterval } from "../models/reviewsModel";
import useStyles from "../styles";
import reviewsTestIds from "../testIds";

// Spec 141 FR 19, section 8: one dot per asset along the window (red when overdue), a month scale and the notice
// when there are more assets than days. The queue above is the accessible list of the same dates.
function AgendaStrip(props: { vm: ReviewsVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const data = vm.data;

  if (!data || data.counts.total === 0) {
    return null;
  }

  return (
    <Card testID={reviewsTestIds.agenda}>
      <View style={styles.blocks}>
        <View style={styles.head}>
          <Text.Heading
            value={t("investment.reviews.agenda.title", { months: vm.months })}
          />
          <Text.Caption
            tone="secondary"
            value={t("investment.reviews.agenda.hint", {
              days: averageInterval(data.counts.total, vm.windowTotalDays),
            })}
          />
        </View>
        {data.capacityPerDay > 1 ? (
          <Text.Caption
            testID={reviewsTestIds.capacityNotice}
            tone="expense"
            value={t("investment.reviews.capacityNotice", {
              count: data.capacityPerDay,
            })}
          />
        ) : null}
        <DotTimeline
          accessibilityLabel={t("investment.reviews.agenda.list")}
          dots={vm.agenda.map((dot) => ({
            id: dot.assetId,
            left: dot.left,
            testID: reviewsTestIds.agendaDot(dot.assetId),
            tone: dot.overdue ? "expense" : "accent",
          }))}
          labels={vm.monthNames(localeTag)}
        />
      </View>
    </Card>
  );
}

export default AgendaStrip;
