import { View } from "react-native";

import { Divider, Icon, SurfaceBlock, Text, Touchable } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { RoutineSummaryVM } from "@screens/Routine/Summary/hooks";
import { SummaryHighlightRow } from "@screens/Routine/Summary/models/RoutineSummaryUIModel";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface HighlightsCardProps {
  compact?: boolean;
  vm: RoutineSummaryVM;
}

const ids = routineTestIds.summary;

// FR 19: three short lists, the longest streaks, the most missed tasks and the turn alerts of the period, in neutral words.
// A row opens the history of its task (182).
function HighlightsCard({ compact, vm }: HighlightsCardProps) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();
  const model = vm.model;

  if (!model) {
    return null;
  }

  function rows(list: SummaryHighlightRow[]) {
    return list.map((row) => (
      <Touchable
        accessibilityLabel={`${row.name}, ${row.value}`}
        accessibilityRole="button"
        key={row.key}
        onPress={() => vm.onTask(row.taskId)}
      >
        <View style={styles.rowBetween}>
          <Text.Body size={compact ? 13 : 14} value={row.name} weight="700" />
          <Text.Body size={compact ? 13 : 14} value={row.value} weight="800" />
        </View>
      </Touchable>
    ));
  }

  return (
    <SurfaceBlock
      gap={compact ? 8 : 12}
      variant={compact ? "summaryPhone" : "web"}
    >
      <Text.Heading
        accessibilityRole="header"
        size={compact ? 15 : 16}
        value={t("routines.summary.highlights.title")}
        weight="800"
      />
      {model.streaks.length > 0 ? (
        <View style={styles.group} testID={ids.highlightsStreaks}>
          <View style={styles.groupTitle}>
            <Icon color={colors.warning} name="fire" size={14} />
            <Text.Caption
              color={colors.warning}
              size={12}
              value={t("routines.summary.highlights.streaks")}
              weight="800"
            />
          </View>
          {rows(model.streaks)}
        </View>
      ) : null}
      {model.mostMissed.length > 0 ? (
        <View style={styles.group} testID={ids.highlightsMostMissed}>
          {compact ? null : <Divider />}
          <Text.Caption
            size={12}
            tone="expense"
            value={t("routines.summary.highlights.mostMissed")}
            weight="800"
          />
          {rows(model.mostMissed)}
        </View>
      ) : null}
      <View style={styles.group} testID={ids.highlightsAlerts}>
        {compact ? null : <Divider />}
        <Text.Caption
          size={12}
          tone="secondary"
          value={t("routines.summary.highlights.alerts")}
          weight="800"
        />
        {model.alerts.length === 0 ? (
          <Text.Caption
            lineHeight={compact ? 20 : 20}
            size={13}
            testID={ids.highlightsAlertsEmpty}
            tone="secondary"
            value={model.alertsEmpty}
            weight="600"
          />
        ) : (
          model.alerts.map((alert) => (
            <Touchable
              accessibilityLabel={`${alert.text}. ${alert.tail}`}
              accessibilityRole="button"
              key={alert.key}
              onPress={() => vm.onTask(alert.taskId)}
            >
              <Text.Caption
                lineHeight={20}
                size={13}
                tone="secondary"
                value={`${alert.text}. ${alert.tail}`}
                weight="600"
              />
            </Touchable>
          ))
        )}
      </View>
    </SurfaceBlock>
  );
}

export default HighlightsCard;
