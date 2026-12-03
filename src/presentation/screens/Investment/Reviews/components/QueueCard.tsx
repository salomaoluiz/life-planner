import { Pressable, View } from "react-native";

import { Card, ColorDot, Text } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";
import { formatDay } from "@screens/Investment/models/format";

import { ReviewsVM } from "../hooks";
import { daysBetween } from "../models/reviewsModel";
import useStyles from "../styles";
import reviewsTestIds from "../testIds";

// Spec 141 FR 19: overdue, today and the next 30 days.
function QueueCard(props: { vm: ReviewsVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { isDark } = useTheme();
  const palette = investmentClassPalette[isDark ? "dark" : "light"];
  const queue = vm.data?.queue;

  function dateLabel(
    group: "overdue" | "today" | "upcoming",
    days: number,
    nextReviewOn: string,
  ): string {
    if (group === "overdue") {
      return t("investment.reviews.badge.overdue", { count: Math.abs(days) });
    }

    return group === "today"
      ? t("investment.reviews.badge.today")
      : formatDay(nextReviewOn, localeTag);
  }

  if (!queue) {
    return null;
  }

  const groups = [
    { items: queue.overdue, key: "overdue" as const },
    { items: queue.today, key: "today" as const },
    { items: queue.upcoming, key: "upcoming" as const },
  ].filter((group) => group.items.length > 0);

  return (
    <View style={styles.queue}>
      <Card>
        <View style={styles.group}>
          <Text.Heading value={t("investment.reviews.queue.title")} />
          {groups.map((group) => (
            <View key={group.key} style={styles.group}>
              <Text.Overline
                tone={group.key === "overdue" ? "expense" : "secondary"}
                value={t(`investment.reviews.queue.${group.key}`)}
              />
              {group.items.map((item) => {
                const days = daysBetween(vm.today, item.nextReviewOn);
                const date = dateLabel(group.key, days, item.nextReviewOn);

                return (
                  <Pressable
                    accessibilityRole="button"
                    key={item.assetId}
                    onPress={() => vm.onOpenAsset(item.assetId)}
                    style={styles.queueRow}
                    testID={reviewsTestIds.queueItem(item.assetId)}
                  >
                    <ColorDot color={palette[item.assetClass]} />
                    <View style={styles.queueText}>
                      <Text.BodyStrong value={item.ticker ?? item.name} />
                      <Text.Caption
                        tone="secondary"
                        value={
                          item.lastReviewedOn
                            ? t("investment.reviews.queue.lastOn", {
                                date: formatDay(item.lastReviewedOn, localeTag),
                              })
                            : t("investment.reviews.queue.never")
                        }
                      />
                    </View>
                    <Text.BodyStrong
                      tone={group.key === "overdue" ? "expense" : "secondary"}
                      value={date}
                    />
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

export default QueueCard;
