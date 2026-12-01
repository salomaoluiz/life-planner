import { View } from "react-native";

import { Button, Card, Divider, IconButton, IconTile, Text } from "@components";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { todaySummaryTestIds } from "@screens/Notifications/testIds";

import useTodaySummaryViewModel from "./hooks/useTodaySummaryViewModel";
import useStyles from "./styles";

// Spec 131 FR 14: today's summary stays on the Home while it is unread, whether the push arrived or not.
function TodaySummaryCard() {
  const vm = useTodaySummaryViewModel();
  const { styles } = useStyles();
  const { t } = useTranslation();
  const isWide = useIsWideLayout();
  const { summary } = vm;

  if (!summary) {
    return null;
  }

  const head = (
    <View style={styles.head}>
      <IconTile name="bell-outline" size="lg" tone="accent" />
      <View style={styles.headText}>
        <Text.Caption
          tone="accent"
          value={t("home.todaySummary.label", { time: summary.time })}
        />
        <Text.BodyStrong value={summary.title} />
        {isWide ? (
          <Text.Caption
            tone="secondary"
            value={t("home.todaySummary.unread")}
          />
        ) : null}
      </View>
      {isWide ? null : (
        <IconButton
          accessibilityLabel={t("home.todaySummary.dismissA11y")}
          name="close"
          onPress={vm.onDismiss}
          testID={todaySummaryTestIds.dismiss}
        />
      )}
    </View>
  );
  const lines = (
    <View style={styles.lines}>
      {summary.lines.map((line) => (
        <View key={line.key} style={styles.line}>
          <View style={styles.lineLabel}>
            <Text.Body value={line.label} />
          </View>
          {line.value ? (
            <Text.BodyStrong
              tone={line.state === "UPCOMING" ? "warning" : "expense"}
              value={line.value}
            />
          ) : null}
        </View>
      ))}
      {summary.more > 0 ? (
        <Text.Caption
          tone="secondary"
          value={t(pluralKey("home.todaySummary.more", summary.more), {
            count: summary.more,
          })}
        />
      ) : null}
    </View>
  );
  const open = (
    <Button.Primary
      label={t("home.todaySummary.open")}
      onPress={vm.onOpen}
      testID={todaySummaryTestIds.open}
    />
  );

  if (isWide) {
    return (
      <Card accent padding="lg" testID={todaySummaryTestIds.card}>
        <View style={styles.split}>
          <View style={styles.splitColumn}>
            {head}
            <View style={styles.actions}>
              {open}
              <Button.Secondary
                label={t("home.todaySummary.dismiss")}
                onPress={vm.onDismiss}
                testID={todaySummaryTestIds.dismiss}
              />
            </View>
          </View>
          <Divider vertical />
          <View style={styles.splitLines}>{lines}</View>
        </View>
      </Card>
    );
  }

  return (
    <Card accent testID={todaySummaryTestIds.card}>
      <View style={styles.stack}>
        {head}
        {lines}
        {open}
      </View>
    </Card>
  );
}

export default TodaySummaryCard;
